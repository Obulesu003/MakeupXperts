'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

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
    // In production, get customerId from session
    // For now, we'll create a test customer or use existing
    let customer = await prisma.user.findFirst({
      where: { email: 'customer@test.com' }
    });

    if (!customer) {
      customer = await prisma.user.create({
        data: {
          email: 'customer@test.com',
          password: 'temp_password', // In production, this would be hashed
          role: 'CUSTOMER',
        }
      });
    }

    // Get artist - if artistId not provided, use first approved artist
    let artistId = formData.artistId;
    if (!artistId) {
      const artist = await prisma.artist.findFirst({
        where: { status: 'APPROVED' }
      });
      artistId = artist?.id;
    }

    if (!artistId) {
      return { success: false, error: 'No artist available' };
    }

    // Calculate commission (20%)
    const commission = formData.amount * 0.20;
    const artistEarning = formData.amount * 0.80;

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        artistId,
        customerId: customer.id,
        serviceType: formData.serviceType,
        eventDate: new Date(formData.eventDate),
        eventAddress: `${formData.address}, ${formData.locality}`,
        amount: formData.amount,
        commission,
        artistEarning,
        status: 'PENDING',
        paymentStatus: 'UNPAID',
        notes: `Phone: ${formData.phone}, Time: ${formData.eventTime}`,
      }
    });

    revalidatePath('/dashboard');
    revalidatePath('/admin');

    return { 
      success: true, 
      bookingId: booking.id,
      message: 'Booking created successfully!' 
    };
  } catch (error) {
    console.error('Booking error:', error);
    return { success: false, error: 'Failed to create booking' };
  }
}

// Update booking status
export async function updateBookingStatus(bookingId: string, status: string) {
  try {
    await prisma.booking.update({
      where: { id: bookingId },
      data: { status }
    });

    revalidatePath('/dashboard');
    revalidatePath('/admin');

    return { success: true };
  } catch (error) {
    console.error('Update error:', error);
    return { success: false, error: 'Failed to update booking' };
  }
}

// Approve artist
export async function approveArtist(artistId: string) {
  try {
    await prisma.artist.update({
      where: { id: artistId },
      data: { status: 'APPROVED' }
    });

    revalidatePath('/admin');
    revalidatePath('/artists');

    return { success: true };
  } catch (error) {
    console.error('Approval error:', error);
    return { success: false, error: 'Failed to approve artist' };
  }
}

// Reject artist
export async function rejectArtist(artistId: string) {
  try {
    await prisma.artist.update({
      where: { id: artistId },
      data: { status: 'REJECTED' }
    });

    revalidatePath('/admin');

    return { success: true };
  } catch (error) {
    console.error('Rejection error:', error);
    return { success: false, error: 'Failed to reject artist' };
  }
}
