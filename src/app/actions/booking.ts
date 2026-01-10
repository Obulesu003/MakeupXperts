"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { createNotification } from "@/lib/notifications";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// Auth wrapper for server actions
async function requireAuth(requiredRole?: "ADMIN" | "ARTIST" | "CUSTOMER") {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new Error("Unauthorized: Please sign in");
  }
  if (requiredRole && session.user.role !== requiredRole) {
    throw new Error(`Forbidden: ${requiredRole} role required`);
  }
  return session;
}

// Create a new booking
export async function createBooking(formData: {
  artistId?: string;
  serviceType: string;
  eventDate: string;
  eventTime: string;
  address: string;
  locality: string;
  phone: string;
  amount: number;
}) {
  try {
    // Require authenticated customer
    const session = await requireAuth("CUSTOMER");
    const customerId = session.user.id;

    // Get artist - if artistId not provided, use first approved artist
    let artistId = formData.artistId;
    if (!artistId) {
      const artist = await prisma.artist.findFirst({
        where: { status: "APPROVED" },
      });
      artistId = artist?.id;
    }

    if (!artistId) {
      return { success: false, error: "No artist available" };
    }

    // Calculate commission (20%)
    const commission = formData.amount * 0.2;
    const artistEarning = formData.amount * 0.8;

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        artistId,
        customerId,
        serviceType: formData.serviceType,
        eventDate: new Date(formData.eventDate),
        eventAddress: `${formData.address}, ${formData.locality}`,
        amount: formData.amount,
        commission,
        artistEarning,
        status: "PENDING",
        paymentStatus: "UNPAID",
        notes: `Phone: ${formData.phone}, Time: ${formData.eventTime}`,
      },
    });

    revalidatePath("/dashboard");
    revalidatePath("/admin");

    return {
      success: true,
      bookingId: booking.id,
      message: "Booking created successfully!",
    };
  } catch (error) {
    console.error("Booking error:", error);
    const message = error instanceof Error ? error.message : "Failed to create booking";
    return { success: false, error: message };
  }
}

export async function updateBookingStatus(bookingId: string, status: string) {
  try {
    // Require authenticated user (artist or admin)
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return { success: false, error: "Unauthorized" };
    }

    // Verify the user has permission to update this booking
    const existingBooking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { artist: { select: { userId: true } } },
    });

    if (!existingBooking) {
      return { success: false, error: "Booking not found" };
    }

    // Only the assigned artist or admin can update
    const isArtist = !!session.user.id && existingBooking.artist?.userId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";

    if (!isArtist && !isAdmin) {
      return { success: false, error: "Forbidden: Not authorized to update this booking" };
    }

    // Refund Logic for Cancellations
    if (status === "CANCELLED" && existingBooking.paymentStatus === "PAID") {
       // Import dynamically to avoid circle if needed, or stick to top-level if safe
       const { processRazorpayRefund } = await import("@/lib/payments");
       
       if (existingBooking.razorpayPaymentId) {
         try {
           const refundResult = await processRazorpayRefund(
             existingBooking.razorpayPaymentId,
             Number(existingBooking.amount), // Convert Decimal to number for Razorpay API
             {
               reason: "Booking cancelled by artist/admin",
               bookingId: bookingId,
               cancelledBy: session.user.role
             }
           );

           if (!refundResult.success) {
             console.error("Automatic refund failed:", refundResult.error);
             // Should we block cancellation? Or just log? 
             // Best to block to prevent inconsistency, or mark as REFUND_FAILED
             return { 
               success: false, 
               error: `Cancellation failed: Refund could not be processed. ${refundResult.error}` 
             };
           }
           
           // If refund success, we'll update paymentStatus to REFUNDED below (or add it to data)
         } catch (refundError) {
           console.error("Refund exception:", refundError);
           return { success: false, error: "Cancellation failed due to refund error" };
         }
       }
    }

    // Optimistic Locking Check
    try {
      const booking = await prisma.booking.update({
        where: { 
          id: bookingId,
          version: existingBooking.version 
        },
        data: { 
          status,
          version: { increment: 1 }, // Increment version
          // Update payment status if we just refunded
          paymentStatus: (status === "CANCELLED" && existingBooking.paymentStatus === "PAID") 
            ? "REFUNDED" 
            : undefined 
        },
        include: {
          artist: { select: { fullName: true } },
          customer: { select: { id: true } },
        },
      });

      revalidatePath("/dashboard");
      revalidatePath("/admin");

      // Notify customer about status change
      const statusMessages: Record<string, string> = {
        CONFIRMED: `Great news! ${booking.artist.fullName} has accepted your booking.`,
        CANCELLED: `Unfortunately, your booking with ${booking.artist.fullName} was cancelled.`,
        COMPLETED: `Your session with ${booking.artist.fullName} has been marked as complete. Please leave a review!`,
      };

      if (statusMessages[status] && booking.customer) {
        await createNotification(
          booking.customer.id,
          "BOOKING_UPDATE",
          `Booking ${status.charAt(0) + status.slice(1).toLowerCase()}`,
          statusMessages[status],
          "/customer/bookings",
          { email: true }, // Send email notification
        );
      }

      return { success: true };
    } catch (error: any) {
      if (error.code === 'P2025') {
        // Record not found means version didn't match (race condition)
        return { success: false, error: "Booking was modified by someone else. Please refresh and try again." };
      }
      throw error;
    }
  } catch (error) {
    console.error("Update error:", error);
    const message = error instanceof Error ? error.message : "Failed to update booking";
    return { success: false, error: message };
  }
}

// Approve artist - ADMIN ONLY
export async function approveArtist(artistId: string) {
  try {
    // Require admin authentication
    await requireAuth("ADMIN");

    await prisma.artist.update({
      where: { id: artistId },
      data: { status: "APPROVED" },
    });

    revalidatePath("/admin");
    revalidatePath("/artists");

    return { success: true };
  } catch (error) {
    console.error("Approval error:", error);
    const message = error instanceof Error ? error.message : "Failed to approve artist";
    return { success: false, error: message };
  }
}

// Reject artist - ADMIN ONLY
export async function rejectArtist(artistId: string) {
  try {
    // Require admin authentication
    await requireAuth("ADMIN");

    await prisma.artist.update({
      where: { id: artistId },
      data: { status: "REJECTED" },
    });

    revalidatePath("/admin");

    return { success: true };
  } catch (error) {
    console.error("Rejection error:", error);
    const message = error instanceof Error ? error.message : "Failed to reject artist";
    return { success: false, error: message };
  }
}
