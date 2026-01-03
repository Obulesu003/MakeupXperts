import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/prisma';
import { authOptions } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';

// POST - Create new booking
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Rate Limiting
  const ip = (request as any).ip || request.headers.get('x-forwarded-for') || 'unknown';
  if (!rateLimit(ip)) {
     return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  try {
    const body = await request.json();
    const { artistId, serviceType, eventDate, eventTime, eventAddress, amount, notes } = body;

    // Validate required fields
    if (!artistId || !serviceType || !eventDate || !amount) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if artist exists and is approved
    const artist = await prisma.artist.findUnique({
      where: { id: artistId }
    });

    if (!artist || artist.status !== 'APPROVED') {
      return NextResponse.json(
        { error: 'Artist not found or not approved' },
        { status: 404 }
      );
    }

    // Check availability - no double booking on same date
    const existingBooking = await prisma.booking.findFirst({
      where: {
        artistId,
        eventDate: new Date(eventDate),
        status: { in: ['PENDING', 'CONFIRMED'] }
      }
    });

    if (existingBooking) {
      return NextResponse.json(
        { error: 'Artist is not available on this date' },
        { status: 400 }
      );
    }

    // Create booking
    const booking = await prisma.booking.create({
      data: {
        artistId,
        customerId: session.user.id,
        serviceType,
        eventDate: new Date(eventDate),
        eventAddress: eventAddress || '',
        amount: parseFloat(amount),
        commission: parseFloat(amount) * 0.20,
        artistEarning: parseFloat(amount) * 0.80,
        notes: notes || null,
        status: 'PENDING',
        paymentStatus: 'UNPAID'
      },
      include: {
        artist: {
          select: {
            fullName: true,
            phone: true
          }
        }
      }
    });

    return NextResponse.json(booking, { status: 201 });
  } catch (error) {
    console.error('Booking creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create booking' },
      { status: 500 }
    );
  }
}

// GET - List bookings (for customer or artist)
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const where: any = {};

    // Get user to check role
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { artist: true }
    });

    if (user?.role === 'ARTIST' && user.artist) {
      // Artist viewing their bookings
      where.artistId = user.artist.id;
    } else {
      // Customer viewing their bookings
      where.customerId = session.user.id;
    }

    if (status) {
      where.status = status;
    }

    const total = await prisma.booking.count({ where });

    const bookings = await prisma.booking.findMany({
      where,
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
            name: true,
            email: true,
            profilePicture: true,
            phone: true
          }
        },
        review: {
          select: {
            id: true,
            rating: true
          }
        }
      },
      orderBy: {
        eventDate: 'desc'
      },
      take: limit,
      skip: skip
    });

    return NextResponse.json({
      bookings,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}
