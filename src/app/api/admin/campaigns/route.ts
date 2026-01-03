import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

// GET /api/admin/campaigns
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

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

    const campaigns = await prisma.seasonalCampaign.findMany({
      orderBy: [
        { isActive: 'desc' },
        { startDate: 'desc' },
      ],
      include: {
        _count: {
          select: { usage: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      campaigns,
    });
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/admin/campaigns
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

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
      campaignType,
      occasion,
      discountType,
      discountValue,
      minBookingValue,
      targetTiers,
      targetServices,
      startDate,
      endDate,
      autoActivate,
    } = body;

    if (!name || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Name, start date, and end date are required' },
        { status: 400 }
      );
    }

    const campaign = await prisma.seasonalCampaign.create({
      data: {
        name,
        description: description || '',
        campaignType: campaignType || 'SEASONAL',
        occasion: occasion || 'CUSTOM',
        discountType: discountType || 'PERCENTAGE',
        discountValue: discountValue || 10,
        minBookingValue: minBookingValue || null,
        targetTiers: targetTiers || ['BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'VIP'],
        targetServices: targetServices || [],
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        autoActivate: autoActivate !== false,
        isActive: false,
      },
    });

    return NextResponse.json({
      success: true,
      campaign,
      message: 'Campaign created successfully',
    });
  } catch (error) {
    console.error('Error creating campaign:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
