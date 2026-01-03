import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET /api/admin/flash-sales
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (user?.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const flashSales = await prisma.flashSale.findMany({
      orderBy: [
        { isActive: 'desc' },
        { startTime: 'desc' },
      ],
      include: {
        _count: {
          select: { bookings: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      flashSales,
    });
  } catch (error) {
    console.error('Error fetching flash sales:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/admin/flash-sales
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (user?.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const {
      name,
      description,
      discountType,
      discountValue,
      maxDiscount,
      minTier,
      allowedTiers,
      totalSlots,
      maxPerCustomer,
      startTime,
      endTime,
      targetServices,
      targetArtists,
    } = body;

    if (!name || !startTime || !endTime) {
      return NextResponse.json(
        { error: 'Name, start time, and end time are required' },
        { status: 400 }
      );
    }

    const flashSale = await prisma.flashSale.create({
      data: {
        name,
        description: description || null,
        discountType: discountType || 'PERCENTAGE',
        discountValue: discountValue || 10,
        maxDiscount: maxDiscount || null,
        minTier: minTier || 'BRONZE',
        allowedTiers: allowedTiers || ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'VIP'],
        totalSlots: totalSlots || 50,
        usedSlots: 0,
        maxPerCustomer: maxPerCustomer || 1,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        targetServices: targetServices || [],
        targetArtists: targetArtists || [],
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      flashSale,
      message: 'Flash sale created successfully',
    });
  } catch (error) {
    console.error('Error creating flash sale:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
