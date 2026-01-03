import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getUserRedemptions } from '@/lib/marketplace';

// GET /api/customer/marketplace/redemptions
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

    const result = await getUserRedemptions(userId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to fetch redemptions' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      redemptions: result.redemptions,
      stats: result.stats,
    });
  } catch (error) {
    console.error('Error in redemptions API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
