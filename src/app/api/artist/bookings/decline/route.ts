import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { 
  verifyArtistAccess, 
  auditArtistAction, 
  getClientIp 
} from "@/lib/artist-utils";
import {
  canArtistDeclineBooking,
  declineBookingDueToRisk,
} from "@/lib/artistProtection";

// POST /api/artist/bookings/decline
export async function POST(request: NextRequest) {
  // Unified Auth + Rate Limiting
  const auth = await verifyArtistAccess(request, "artist-write");
  if (!auth.success) return auth.response;

  try {
    const body = await request.json();
    const { bookingId, reason } = body;

    if (!bookingId) {
      return NextResponse.json(
        { error: "Booking ID is required" },
        { status: 400 },
      );
    }

    // Get booking details and verify ownership
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { customer: true },
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    // Verify this booking belongs to the artist (Double check, although verify checked user role)
    if (booking.artistId !== auth.artistId) {
      return NextResponse.json(
        { error: "Forbidden - Not your booking" },
        { status: 403 },
      );
    }

    // Check if artist can decline
    const canDecline = await canArtistDeclineBooking(
      auth.artistId,
      booking.customerId,
      bookingId,
    );

    if (!canDecline.canDecline && !reason) {
      return NextResponse.json(
        { error: "A valid reason is required to decline this booking" },
        { status: 400 },
      );
    }

    // Decline the booking
    const result = await declineBookingDueToRisk(
      auth.artistId,
      booking.customerId,
      bookingId,
      reason || canDecline.reason || "Artist declined",
    );

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }

    // Audit Log
    auditArtistAction({
      action: "booking_declined",
      artistId: auth.artistId,
      targetId: bookingId,
      targetType: "booking",
      details: { reason, autoDeclined: canDecline.autoDecline },
      ip: getClientIp(request),
    });

    return NextResponse.json({
      success: true,
      message: result.message,
      autoDeclined: canDecline.autoDecline,
    });
  } catch (error) {
    console.error("Error declining booking:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
