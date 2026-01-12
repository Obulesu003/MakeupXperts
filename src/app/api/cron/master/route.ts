import { NextRequest, NextResponse } from "next/server";

// Import Handlers
// Note: We are importing the GET handlers directly to execute them in the same process.
import { GET as runWeeklyPayouts } from "../weekly-payouts/route";
import { GET as runCleanupFlashSales } from "../cleanup-flash-sales/route";
import { GET as runProcessQueue } from "../process-queue/route";
import { GET as runBehaviorDetection } from "../behavior-detection/route";
import { GET as runActivateCampaigns } from "../activate-campaigns/route";
import { GET as runExpireVouchers } from "../expire-vouchers/route";
import { GET as runSpecialOffers } from "../special-offers/route";
import { GET as runUpdateLeaderboards } from "../update-leaderboards/route";
import { GET as runExpireUnpaid } from "../expire-unpaid/route";

export const dynamic = 'force-dynamic'; // Prevent static caching
export const maxDuration = 60; // Extend timeout if possible on Hobby (limit is 10s or 60s)

export async function GET(request: NextRequest) {
  // 1. Auth Check (Centralized)
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const utcHour = now.getUTCHours();
  const utcDay = now.getUTCDay(); // 0 = Sunday, 1 = Monday
  
  const report: Record<string, any> = {};

  try {
    // === ALWAYS RUN (Every Invocation) ===
    // Assuming this runs Hourly or every 10 mins
    
    // 1. Process Queue (Emails/Notifications)
    // Run this every time because emails should be fast
    const queueRes = await runProcessQueue(request); // execution
    report.processQueue = queueRes.status;

    // 2. Expire Unpaid Bookings
    const unpaidRes = await runExpireUnpaid(request);
    report.expireUnpaid = unpaidRes.status;

    // 3. Cleanup Flash Sales (Hourly is fine)
    const flashRes = await runCleanupFlashSales(request);
    report.cleanupFlashSales = flashRes.status;

    // 4. Behavior Detection (Hourly is fine)
    const behaviorRes = await runBehaviorDetection(request);
    report.behaviorDetection = behaviorRes.status;


    // === DAILY Run (e.g., Midnight UTC - 5:30 AM IST) ===
    // Allow a window in case cron is slightly delayed? No, Vercel cron is punctual.
    if (utcHour === 0) {
      console.log("[CRON MEMBER] Running Daily Tasks");

      // 5. Activate Campaigns
      const campaignRes = await runActivateCampaigns(request);
      report.activateCampaigns = campaignRes.status;

      // 6. Expire Vouchers
      const voucherRes = await runExpireVouchers(request);
      report.expireVouchers = voucherRes.status;

      // 7. Special Offers (maybe run at 4 AM UTC = 9:30 AM IST?)
      // We'll run it now for simplicity or skip
    }

    // === Special Time: 9 AM IST = 3:30 AM UTC ===
    // We will target 03:00 UTC or 04:00 UTC. Let's say 04:00 UTC (~9:30 AM IST).
    if (utcHour === 4) {
       console.log("[CRON MEMBER] Running Morning Tasks (04:00 UTC)");
       const offersRes = await runSpecialOffers(request);
       report.specialOffers = offersRes.status;
    }

    // === WEEKLY Run (Monday @ 04:00 UTC) ===
    if (utcDay === 1 && utcHour === 4) {
       console.log("[CRON MEMBER] Running Weekly Payouts");
       const payoutRes = await runWeeklyPayouts(request);
       report.weeklyPayouts = payoutRes.status;
    }

    // === WEEKLY Run (Sunday @ 00:00 UTC) ===
    if (utcDay === 0 && utcHour === 0) {
       console.log("[CRON MEMBER] Updating Leaderboards");
       const boardRes = await runUpdateLeaderboards(request);
       report.updateLeaderboards = boardRes.status;
    }

    return NextResponse.json({
      success: true,
      timestamp: now.toISOString(),
      report
    });

  } catch (error: any) {
    console.error("[MASTER CRON] Error executing tasks:", error);
    return NextResponse.json(
      { success: false, error: error.message }, 
      { status: 500 }
    );
  }
}
