import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { sendBookingCancellationEmail } from "@/lib/gmailEmail";
import Razorpay from "razorpay";

// POST - Initiate Refund (Admin Only)
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  // 1. Authorization Check
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { bookingId, amount, reason } = body;

    if (!bookingId || !reason) {
      return NextResponse.json(
        { error: "Booking ID and reason are required" },
        { status: 400 },
      );
    }

    // 2. Fetch Booking
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        customer: true,
        artist: true,
      },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.paymentStatus !== "PAID") {
      return NextResponse.json(
        { error: "Booking is not in PAID state" },
        { status: 400 },
      );
    }

    // 3. Initialize Razorpay
    const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

    if (!RAZORPAY_KEY_SECRET) {
      return NextResponse.json(
        { error: "Payment gateway configuration missing" },
        { status: 500 },
      );
    }

    // Default to full amount if not specified
    // Handle Decimal type from Prisma by converting to number
    const refundAmount = Number(amount || booking.amount);

    // Verify original payment exists
    if (!booking.razorpayPaymentId) {
      return NextResponse.json(
        { error: "Original payment ID not found for this booking" },
        { status: 400 }
      );
    }

    // Process refund via Razorpay (NO MOCK MODE)
    let refundId = null;
    
    try {
      const razorpay = new Razorpay({
        key_id: RAZORPAY_KEY_ID!,
        key_secret: RAZORPAY_KEY_SECRET,
      });

      const refund = await razorpay.payments.refund(
        booking.razorpayPaymentId,
        {
          amount: Math.round(refundAmount * 100), // Refund amount in paise
          notes: {
            reason: reason,
            bookingId: booking.id,
            refundedBy: session.user.id,
          },
        }
      );

      refundId = refund.id;
    } catch (rpError: any) {
      console.error("[REFUND] Razorpay error:", rpError);
      return NextResponse.json(
        { error: `Refund failed: ${rpError.message || "Payment gateway error"}` },
        { status: 502 }
      );
    }

    // 4. Update Database
    await prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: "CANCELLED",
        paymentStatus: "REFUNDED",
        notes: booking.notes
          ? `${booking.notes}\nRefunded: ${reason}`
          : `Refunded: ${reason}`,
      },
    });

    // 5. Send Notification
    await sendBookingCancellationEmail(
      booking.customer.email,
      booking.customer.name || "Customer",
      booking.artist.fullName,
      booking.serviceType,
      new Date(booking.eventDate).toLocaleDateString(),
      reason,
      refundAmount,
    );

    return NextResponse.json({
      success: true,
      message: "Refund processed successfully",
      refundId,
      amount: refundAmount,
    });
  } catch (error) {
    console.error("Refund processing error:", error);
    return NextResponse.json(
      { error: "Failed to process refund" },
      { status: 500 },
    );
  }
}
