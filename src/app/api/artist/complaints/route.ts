import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { submitArtistComplaint } from '@/lib/artistProtection';

// POST /api/artist/complaints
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
    const { customerId, bookingId, complaintType, description, severity } = body;

    if (!customerId || !complaintType || !description) {
      return NextResponse.json(
        { error: 'Customer ID, complaint type, and description are required' },
        { status: 400 }
      );
    }

    const validTypes = [
      'NO_SHOW',
      'LATE_CANCELLATION',
      'RUDE_BEHAVIOR',
      'HARASSMENT',
      'PAYMENT_ISSUE',
      'UNREASONABLE_DEMANDS',
      'PHYSICAL_AGGRESSION',
      'VERBAL_ABUSE',
      'OTHER',
    ];

    if (!validTypes.includes(complaintType)) {
      return NextResponse.json(
        { error: 'Invalid complaint type' },
        { status: 400 }
      );
    }

    const result = await submitArtistComplaint({
      artistId: artist.id,
      customerId,
      bookingId,
      complaintType,
      description,
      severity: severity || 'MEDIUM',
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      alertId: result.alertId,
      message: result.message,
    });
  } catch (error) {
    console.error('Error submitting complaint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/artist/complaints
export async function GET(request: NextRequest) {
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

    // Get complaints filed by this artist (via reputation alerts)
    const complaints = await prisma.reputationAlert.findMany({
      where: {
        alertType: { startsWith: 'ARTIST_COMPLAINT_' },
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            customerStatus: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({
      success: true,
      complaints,
    });
  } catch (error) {
    console.error('Error fetching complaints:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
