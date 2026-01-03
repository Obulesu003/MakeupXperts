import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import { createNotification } from '@/lib/notifications';
import { sendAdminAlertEmail } from '@/lib/emailNotifications';

// PATCH - Update booking status
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { status } = body;

    // Validate status
    const validStatuses = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status' },
        { status: 400 }
      );
    }

    // Get booking to verify ownership
    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: { artist: true }
    });

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // Check if user is the artist for this booking
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { artist: true }
    });

    if (user?.role !== 'ARTIST' || user.artist?.id !== booking.artistId) {
      return NextResponse.json(
        { error: 'Only the artist can update booking status' },
        { status: 403 }
      );
    }

    // Update booking
    const updatedBooking = await prisma.booking.update({
      where: { id: params.id },
      data: { status },
      include: {
        artist: {
          select: {
            fullName: true
          }
        },
        customer: {
          select: {
            id: true,
            email: true,
            name: true
          }
        }
      }
    });

    // Send notifications if cancelled
    if (status === 'CANCELLED') {
      try {
        // 1. Notify Customer (In-App)
        if (updatedBooking.customer?.id) {
          await createNotification(
            updatedBooking.customer.id,
            'BOOKING_UPDATE',
            'Booking Cancelled',
            `Your booking with ${updatedBooking.artist.fullName} has been cancelled by the artist.`,
            `/customer/dashboard`
          );
        }

        // 2. Notify Admin (Email Alert)
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@makeupkxperts.com';
        await sendAdminAlertEmail(
          adminEmail,
          'Booking Cancelled by Artist',
          updatedBooking.customer?.name || 'Unknown Customer',
          'Medium', // Severity
          `Booking ID: ${updatedBooking.id} was cancelled by artist ${updatedBooking.artist.fullName}.`
        );
        
        console.log(`[CANCEL] Notifications sent for booking ${updatedBooking.id}`);
      } catch (notifyError) {
        console.error('Error sending cancellation notifications:', notifyError);
        // Don't fail the request if notifications fail
      }
    }

    return NextResponse.json(updatedBooking);
  } catch (error) {
    console.error('Error updating booking:', error);
    return NextResponse.json(
      { error: 'Failed to update booking' },
      { status: 500 }
    );
  }
}

// GET - Get single booking details
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const booking = await prisma.booking.findUnique({
      where: { id: params.id },
      include: {
        artist: {
          select: {
            fullName: true,
            phone: true,
            profilePicture: true
          }
        },
        customer: {
          select: {
            email: true
          }
        }
      }
    });

    if (!booking) {
      return NextResponse.json(
        { error: 'Booking not found' },
        { status: 404 }
      );
    }

    // Verify user has access to this booking
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { artist: true }
    });

    const isCustomer = booking.customerId === session.user.id;
    const isArtist = user?.artist?.id === booking.artistId;

    if (!isCustomer && !isArtist) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      );
    }

    return NextResponse.json(booking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    return NextResponse.json(
      { error: 'Failed to fetch booking' },
      { status: 500 }
    );
  }
}
