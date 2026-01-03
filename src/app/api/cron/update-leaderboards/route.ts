import { NextRequest, NextResponse } from 'next/server';
import { updateAllLeaderboards } from '@/lib/gamification';

// GET /api/cron/update-leaderboards
export async function GET(request: NextRequest) {
  try {
    // Verify cron secret (optional security)
    const authHeader = request.headers.get('authorization');
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('[CRON] Starting leaderboard update...');
    const result = await updateAllLeaderboards();

    if (!result.success) {
      console.error('[CRON] Leaderboard update failed:', result.error);
      return NextResponse.json(
        { error: 'Failed to update leaderboards' },
        { status: 500 }
      );
    }

    console.log('[CRON] Leaderboard update completed successfully');
    return NextResponse.json({
      success: true,
      message: 'All leaderboards updated successfully',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[CRON] Error updating leaderboards:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
