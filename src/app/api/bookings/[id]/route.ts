import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { checkAchievements } from "@/lib/gamification";
import {
  awardLoyaltyPoints,
  updateUserStatsAfterBooking,
} from "@/lib/analytics";
import { createNotification } from "@/lib/notifications";

// PATCH - Update booking status
export async function PATCH(
  req: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { status } = body;

    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: { artist: true, customer: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Only artist can confirm, complete; customer can cancel
    const artist = await prisma.artist.findUnique({
      where: { userId: session.user.id },
    });
    const isArtist = artist && artist.id === booking.artistId;
    const isCustomer = booking.customerId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";

    if (!isArtist && !isCustomer && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Status transition rules
    if (status === "CONFIRMED" && !isArtist && !isAdmin) {
      return NextResponse.json(
        { error: "Only artist can confirm" },
        { status: 403 },
      );
    }
    if (status === "COMPLETED" && !isArtist && !isAdmin) {
      return NextResponse.json(
        { error: "Only artist can complete" },
        { status: 403 },
      );
    }

    // Transactional Update
    const updatedBooking = await prisma.$transaction(async (tx) => {
      // 1. Update Booking Status
      const b = await tx.booking.update({
        where: { id: params.id },
        data: { status },
      });

      // 2. If Completed & Paid, Credit Wallet
      if (status === "COMPLETED" && booking.paymentStatus === "PAID") {
        // Only credit if it wasn't already completed (idempotency check basically)
        // But since we fetch 'booking' above which has old status, this is safe-ish.
        // Ideally we check booking.status !== 'COMPLETED'
        if (booking.status !== "COMPLETED") {
          await tx.artist.update({
            where: { id: booking.artistId },
            data: { walletBalance: { increment: Number(booking.artistEarning || 0) } },
          });
        }
      }
      return b;
    });

    // On COMPLETED - trigger achievements, points, stats
    if (status === "COMPLETED" && booking.paymentStatus === "PAID") {
      // Update customer stats
      await updateUserStatsAfterBooking(
        booking.customerId,
        Number(booking.amount),
        true,
      );

      // Award loyalty points (1 point per ₹10 spent)
      const pointsEarned = Math.floor(Number(booking.amount) / 10);
      await awardLoyaltyPoints(
        booking.customerId,
        pointsEarned,
        `Booking completed: ${booking.serviceType}`,
        "BOOKING_COMPLETED",
      );

      // Check for Referral Reward (First Booking Bonus)
      // This validates the user is real and spending money before awarding referral points
      if (booking.customer.referredBy) {
        const pastBookings = await prisma.booking.count({
          where: {
            customerId: booking.customerId,
            status: "COMPLETED",
            id: { not: params.id },
          },
        });

        if (pastBookings === 0) {
          const { processReferralReward } = await import("@/lib/promoCodes");
          const rewards = await processReferralReward(
            booking.customer.referredBy,
            booking.customerId,
          );

          if (rewards) {
             // Notify Customer about Bonus
             await createNotification(
               booking.customerId,
               "SYSTEM",
               "Referral Bonus Unlocked!",
               `Welcome! You earned ${rewards.referred} bonus points for your first booking.`,
               "/customer/dashboard",
             );
              // Notify Referrer
             await createNotification(
               booking.customer.referredBy,
               "SYSTEM",
               "Referral Success",
               `Your friend ${booking.customer.name} completed their first booking! You earned ${rewards.referrer} points.`,
               "/customer/dashboard",
             );
          }
        }
      }

      // Check for achievement unlocks
      await checkAchievements(booking.customerId);

      // Notify customer
      await createNotification(
        booking.customerId,
        "BOOKING_UPDATE",
        "Booking Completed",
        `Your ${booking.serviceType} with ${booking.artist.fullName} has been marked complete. You earned ${pointsEarned} loyalty points!`,
        "/customer/bookings",
      );

      // Send Completion Email
      if (booking.customer.email) {
          try {
             const { sendBookingCompletionEmail } = await import("@/lib/emailNotifications");
             await sendBookingCompletionEmail(booking.customer.email, booking.customer.name || "", booking.serviceType, booking.artist.fullName);
          } catch (e) { console.error("Completion email failed", e); }
      }
    }

    // On CANCELLED - notify both parties
    if (status === "CANCELLED") {
      const cancelledBy = isCustomer ? "customer" : "artist";

      let refundAmount = 0;
      let refundNote = "";

      // Calculate Refund Eligibility
      if (booking.paymentStatus === "PAID") {
        const eventTime = new Date(booking.eventDate).getTime();
        const now = Date.now();
        const hoursUntilEvent = (eventTime - now) / (1000 * 60 * 60);

        let refundPercent = 0;
        if (hoursUntilEvent >= 72) refundPercent = 100;
        else if (hoursUntilEvent >= 48) refundPercent = 75;
        else if (hoursUntilEvent >= 24) refundPercent = 50;
        else refundPercent = 0;

        refundAmount = Math.floor(Number(booking.amount) * (refundPercent / 100));

        let processAutoRefund = false;
        let refundError = "";

        if (refundAmount > 0) {
          // Wallet Safety Check
          const currentArtist = await prisma.artist.findUnique({
            where: { id: booking.artistId },
          });

          // We can safely refund IF the artist has enough balance to cover their share of the deduction.
          // Actually, strictly speaking, we need to claw back 'artistEarning'.
          // If refundAmount is Full, we claw back full 'artistEarning'.
          // If Partial, we claw back proportional? usually simpler to just claw back the Refund Amount from them
          // (assuming Platform covers commission loss or we split it).
          // For MVP Stability: Claw back 'artistEarning' if Full Refund.
          // Simplification: We blindly try to deduct 'artistEarning' from Wallet.
          // If Wallet < artistEarning, MANUAL REFUND.

          // Logic:
          // 1. Is it safe?
          if (
            currentArtist &&
            Number(currentArtist.walletBalance) >= Number(booking.artistEarning)
          ) {
            processAutoRefund = true;
          } else {
            refundError =
              "Insufficient Artist Wallet Balance. Manual Refund Required.";
          }
        }

        if (processAutoRefund && booking.razorpayPaymentId) {
          const { processRazorpayRefund } = await import("@/lib/payments");
          const result = await processRazorpayRefund(
            booking.razorpayPaymentId,
            refundAmount,
            {
              reason: "Booking Cancelled by User",
              bookingId: booking.id,
            },
          );

          if (result.success) {
            refundNote = `Auto-Refund Processed: ₹${refundAmount}`;

            // Transactional DB Update
            await prisma.$transaction([
              // 1. Deduct from Artist Wallet (Clawback)
              prisma.artist.update({
                where: { id: booking.artistId },
                data: { walletBalance: { decrement: Number(booking.artistEarning) } },
              }),
              // 2. Mark Booking as Refunded (Partial or Full)
              // If Full Refund -> REFUNDED. If Partial -> PARTIALLY_REFUNDED (or just log it).
              // Keeping simple: REFUNDED if > 0.
              prisma.booking.update({
                where: { id: params.id },
                data: { paymentStatus: "REFUNDED" },
              }),
            ]);
          } else {
            refundNote = `Refund Failed (Gateway): ${result.error}. Manual Check Required.`;
            // Create Admin Alert (TODO)
          }
        } else if (refundAmount > 0) {
          refundNote = `Refund Pending (Manual): ₹${refundAmount}. Reason: ${refundError || "No Payment ID"}`;
        } else {
          refundNote = "No refund applicable (Cancellation Policy).";
        }

        // Append to existing notes
        const currentNotes = booking.notes || "";
        await prisma.booking.update({
          where: { id: params.id },
          data: {
            notes: `${currentNotes}\n[System] ${refundNote}`.trim(),
          },
        });
      }

      // Revoke Points if previously completed (Gamification Fix)
      if (booking.status === "COMPLETED") {
        const pointsToRevoke = Math.floor(Number(booking.amount) / 10);
        const { revokeLoyaltyPoints } = await import("@/lib/analytics");
        await revokeLoyaltyPoints(
          booking.customerId,
          pointsToRevoke,
          `Booking Cancelled: ${booking.serviceType}`,
        );
      }

      await createNotification(
        booking.customerId,
        "BOOKING_UPDATE",
        "Booking Cancelled",
        `Your booking for ${booking.serviceType} has been cancelled. ${refundAmount > 0 ? `Refund of ₹${refundAmount} will be processed.` : "No refund applicable."}`,
        "/customer/bookings",
      );

      await createNotification(
        booking.artist.userId,
        "BOOKING_UPDATE",
        "Booking Cancelled",
        `A booking for ${booking.serviceType} has been cancelled by the ${cancelledBy}.`,
        "/dashboard/bookings",
      );

      // Send Email with refund info
      if (booking.customer.email) {
          try {
            const { sendBookingCancellationEmail } = await import("@/lib/emailNotifications");
            await sendBookingCancellationEmail(
                booking.customer.email, 
                booking.customer.name || "", 
                booking.serviceType, 
                new Date(booking.eventDate).toLocaleDateString(), 
                refundNote
            );
          } catch (e) { console.error("Cancellation email failed", e); }
      }
    }

    return NextResponse.json(updatedBooking);
  } catch (error) {
    console.error("Error updating booking:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        artist: {
          select: { fullName: true, phone: true },
        },
        customer: {
          select: { name: true, email: true, phone: true, address: true },
        },
        promoCode: {
          select: { code: true, discountType: true, discountValue: true },
        },
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Security check: Only customer or artist involved can view
    const isCustomer = booking.customerId === session.user.id;
    const isArtist = booking.artistId === (session.user as any).artistId; // Simplify role check logic

    // We can rely on role + ID check.
    // Ideally we check if session.user.id == customerId OR session.user.artistId == booking.artistId
    // But for MVP, if you are ADMIN you can also view.

    if (session.user.role !== "ADMIN" && !isCustomer) {
      // Check if artist
      const artist = await prisma.artist.findUnique({
        where: { userId: session.user.id },
      });
      if (!artist || artist.id !== booking.artistId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    }

    // Data Privacy: Mask contact details if event is > 24h away
    const eventTime = new Date(booking.eventDate).getTime();
    const now = Date.now();
    const hoursUntilEvent = (eventTime - now) / (1000 * 60 * 60);
    const shouldMask = hoursUntilEvent > 24;

    if (shouldMask) {
      if (booking.artist) {
        if (booking.artist.phone) booking.artist.phone = '******' + booking.artist.phone.slice(-4);
      }
      if (booking.customer) {
        if (booking.customer.email) booking.customer.email = booking.customer.email.replace(/(.{2})(.*)(@.*)/, '$1******$3');
        if (booking.customer.phone) booking.customer.phone = '******' + booking.customer.phone.slice(-4);
        // Address is also PII, but maybe needed for planning? 
        // Remediation plan specified Phone/Email. Keeping address visible for now as it might be needed for travel estimation.
      }
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error("Error fetching booking:", error);
    return NextResponse.json({ error: "Internal Error" }, { status: 500 });
  }
}
