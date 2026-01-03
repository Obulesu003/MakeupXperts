import { NextRequest, NextResponse } from 'next/server';
import { expireOldVouchers } from '@/lib/marketplace';

// GET /api/cron/expire-vouchers
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('[CRON] Expiring old vouchers...');
    const result = await expireOldVouchers();

    if (!result.success) {
      console.error('[CRON] Voucher expiration failed:', result.error);
      return NextResponse.json(
        { error: 'Failed to expire vouchers' },
        { status: 500 }
      );
    }

    console.log(`[CRON] Expired ${result.expired} old vouchers`);
    return NextResponse.json({
      success: true,
      expired: result.expired,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[CRON] Error expiring vouchers:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
