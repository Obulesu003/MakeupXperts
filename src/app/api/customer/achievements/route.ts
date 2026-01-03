import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import {
  getUserAchievements,
  checkAchievements,
} from '@/lib/gamification';

// GET /api/customer/achievements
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

    const result = await getUserAchievements(userId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to fetch achievements' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      unlocked: result.unlocked,
      locked: result.locked,
      stats: {
        totalUnlocked: result.totalUnlocked,
        totalAchievements: result.totalAchievements,
        completionRate: result.completionRate,
      },
    });
  } catch (error) {
    console.error('Error in achievements API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/customer/achievements/check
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

    const result = await checkAchievements(userId);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Failed to check achievements' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      newlyUnlocked: result.newlyUnlocked,
      totalUnlocked: result.totalUnlocked,
      message:
        result.newlyUnlocked.length > 0
          ? `Congratulations! You unlocked ${result.newlyUnlocked.length} new achievement(s)!`
          : 'No new achievements unlocked',
    });
  } catch (error) {
    console.error('Error in check achievements API:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
