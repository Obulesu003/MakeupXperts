import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    // Authenticate Cron Request (Optional but recommended)
    // Vercel Cron sends a specific header 'Authorization' if configured
    // checking for 'CRON_SECRET' if available in env
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // In production, CRON_SECRET should always be set
    if (!cronSecret && process.env.NODE_ENV === 'production') {
      console.error('[CRON] CRON_SECRET not configured in production!');
      return NextResponse.json({ error: 'Server misconfigured' }, { status: 500 });
    }

    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000);

    // Find and update expired bookings
    const result = await prisma.booking.updateMany({
      where: {
        paymentStatus: "UNPAID",
        status: "PENDING", // Only cancel pending ones
        createdAt: {
          lt: thirtyMinutesAgo,
        },
      },
      data: {
        status: "CANCELLED",
        notes: "Automatically cancelled due to non-payment (30 min timeout)",
      },
    });

    console.log(`[CRON] Expired ${result.count} unpaid bookings.`);

    return NextResponse.json({
      success: true,
      count: result.count,
      message: `Cancelled ${result.count} unpaid bookings`,
    });
  } catch (error) {
    console.error("[CRON ERROR]", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
