import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  getMarketplaceItems,
  redeemPoints,
  getUserRedemptions,
} from '@/lib/marketplace';

// GET /api/customer/marketplace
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

    const result = await getMarketplaceItems(userId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to fetch marketplace items' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      items: result.items,
    });
  } catch (error) {
    console.error('Error in marketplace API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/customer/marketplace/redeem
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
    const { itemId } = body;

    if (!itemId) {
      return NextResponse.json(
        { error: 'Item ID is required' },
        { status: 400 }
      );
    }

    const result = await redeemPoints(userId, itemId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to redeem points' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      redemption: result.redemption,
      message: result.message,
    });
  } catch (error) {
    console.error('Error in redeem points API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
