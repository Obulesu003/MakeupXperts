import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  getActiveFlashSales,
  getUpcomingFlashSales,
  checkFlashSaleEligibility,
  claimFlashSaleSlot,
} from '@/lib/flashSales';

// GET /api/customer/flash-sales
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type') || 'active';

    if (type === 'upcoming') {
      const result = await getUpcomingFlashSales(5);
      return NextResponse.json(result);
    }

    // Get active flash sales with eligibility
    const result = await getActiveFlashSales(userId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to fetch flash sales' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      flashSales: result.flashSales,
    });
  } catch (error) {
    console.error('Error in flash sales API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/customer/flash-sales/claim
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const body = await request.json();
    const { flashSaleId } = body;

    if (!flashSaleId) {
      return NextResponse.json(
        { error: 'Flash sale ID is required' },
        { status: 400 }
      );
    }

    // Check eligibility first
    const eligibility = await checkFlashSaleEligibility(userId, flashSaleId);

    if (!eligibility.eligible) {
      return NextResponse.json(
        { error: eligibility.reason },
        { status: 400 }
      );
    }

    // Claim slot
    const result = await claimFlashSaleSlot(userId, flashSaleId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.reason || 'Failed to claim slot' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      booking: result.booking,
      message: result.message,
    });
  } catch (error) {
    console.error('Error in claim flash sale API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
