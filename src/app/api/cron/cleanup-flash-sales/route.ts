import { NextRequest, NextResponse } from 'next/server';
import { deactivateExpiredFlashSales } from '@/lib/flashSales';

// GET /api/cron/cleanup-flash-sales
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('[CRON] Cleaning up expired flash sales...');
    const result = await deactivateExpiredFlashSales();

    if (!result.success) {
      console.error('[CRON] Flash sale cleanup failed:', result.error);
      return NextResponse.json(
        { error: 'Failed to cleanup flash sales' },
        { status: 500 }
      );
    }

    console.log(`[CRON] Deactivated ${result.deactivated} expired flash sales`);
    return NextResponse.json({
      success: true,
      deactivated: result.deactivated,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[CRON] Error cleaning up flash sales:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
