import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { canArtistDeclineBooking, declineBookingDueToRisk } from '@/lib/artistProtection';

// POST /api/artist/bookings/decline
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Verify user is an artist
    const artist = await prisma.artist.findFirst({
      where: { userId: session.user.id },
    });

    if (!artist) {
      return NextResponse.json(
        { error: 'Forbidden - Artist access required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { bookingId, reason } = body;

    if (!bookingId) {
      return NextResponse.json(
        { error: 'Booking ID is required' },
        { status: 400 }
      );
    }

    // Get booking details
    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { user: true },
    });

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // Verify this booking belongs to the artist
    if (booking.artistId !== artist.id) {
      return NextResponse.json(
        { error: 'Forbidden - Not your booking' },
        { status: 403 }
      );
    }

    // Check if artist can decline
    const canDecline = await canArtistDeclineBooking(
      artist.id,
      booking.userId,
      bookingId
    );

    if (!canDecline.canDecline && !reason) {
      return NextResponse.json(
        { error: 'A valid reason is required to decline this booking' },
        { status: 400 }
      );
    }

    // Decline the booking
    const result = await declineBookingDueToRisk(
      artist.id,
      booking.userId,
      bookingId,
      reason || canDecline.reason || 'Artist declined'
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      autoDeclined: canDecline.autoDecline,
    });
  } catch (error) {
    console.error('Error declining booking:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
