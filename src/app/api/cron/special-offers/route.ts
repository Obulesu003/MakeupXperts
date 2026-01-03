import { NextRequest, NextResponse } from 'next/server';
import { generateDailySpecialOffers } from '@/lib/promoCodes';

// POST /api/cron/special-offers
export async function POST(request: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('[CRON] Running daily special offers generation...');

    const result = await generateDailySpecialOffers();

    console.log('[CRON] Special offers generated:', result);

    return NextResponse.json({
      success: true,
      message: 'Daily special offers generated',
      ...result,
    });
  } catch (error) {
    console.error('[CRON] Error generating special offers:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Also allow GET for testing
export async function GET(request: NextRequest) {
  return POST(request);
}
