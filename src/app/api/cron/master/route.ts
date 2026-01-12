import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Import Handlers
import { GET as runWeeklyPayouts } from "../weekly-payouts/route";
import { GET as runCleanupFlashSales } from "../cleanup-flash-sales/route";
import { GET as runProcessQueue } from "../process-queue/route";
import { GET as runBehaviorDetection } from "../behavior-detection/route";
import { GET as runActivateCampaigns } from "../activate-campaigns/route";
import { GET as runExpireVouchers } from "../expire-vouchers/route";
import { GET as runSpecialOffers } from "../special-offers/route";
import { GET as runUpdateLeaderboards } from "../update-leaderboards/route";
import { GET as runExpireUnpaid } from "../expire-unpaid/route";

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

async function shouldRunTask(key: string, frequency: 'DAILY' | 'WEEKLY', targetDay?: number): Promise<boolean> {
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0]; // YYYY-MM-DD
  
  if (frequency === 'WEEKLY' && targetDay !== undefined) {
    if (today.getUTCDay() !== targetDay) return false;
  }

  const setting = await prisma.platformSetting.findUnique({
    where: { key }
  });

  if (!setting || setting.value !== dateStr) {
    return true;
  }
  return false;
}

async function markTaskComplete(key: string) {
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0];
  
  await prisma.platformSetting.upsert({
    where: { key },
    update: { value: dateStr },
    create: { key, value: dateStr }
  });
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const report: Record<string, any> = {};

  try {
    // 1. High Frequency Tasks (Run every invocation - 10 mins)
    // These deal with immediate state and don't need daily locking
    const queueRes = await runProcessQueue(request);
    report.processQueue = queueRes.status;

    await runExpireUnpaid(request);
    await runCleanupFlashSales(request);
    await runBehaviorDetection(request);

    // 2. Daily Tasks (Run once per day, as soon as possible after midnight)
    if (await shouldRunTask('cron_last_daily_run', 'DAILY')) {
      console.log("[MASTER CRON] Running Daily Tasks");
      try {
        await runActivateCampaigns(request);
        await runExpireVouchers(request);
        await markTaskComplete('cron_last_daily_run');
        report.dailyTasks = "Executed";
      } catch (e) {
        console.error("Daily tasks failed", e);
        report.dailyTasks = "Failed";
      }
    } else {
      report.dailyTasks = "Skipped (Already Done)";
    }

    // 3. Morning Tasks (Run once per day, only after 04:00 UTC)
    const now = new Date();
    if (now.getUTCHours() >= 4 && await shouldRunTask('cron_last_morning_run', 'DAILY')) {
       console.log("[MASTER CRON] Running Morning Tasks");
       try {
         await runSpecialOffers(request);
         await markTaskComplete('cron_last_morning_run');
         report.morningTasks = "Executed";
       } catch (e) {
         console.error("Morning tasks failed", e);
       }
    }

    // 4. Weekly Payouts (Validation: Monday)
    if (await shouldRunTask('cron_last_weekly_payout', 'WEEKLY', 1)) {
       // Only run if it's after 04:00 UTC to ensure banks are open/ready
       if (now.getUTCHours() >= 4) {
          console.log("[MASTER CRON] Running Weekly Payouts");
          try {
            await runWeeklyPayouts(request);
            await markTaskComplete('cron_last_weekly_payout');
            report.weeklyPayouts = "Executed";
          } catch (e) {
            console.error("Payouts failed", e);
          }
       }
    }

    // 5. Weekly Leaderboards (Sunday)
    if (await shouldRunTask('cron_last_weekly_leaderboard', 'WEEKLY', 0)) {
       console.log("[MASTER CRON] Updating Leaderboards");
       try {
         await runUpdateLeaderboards(request);
         await markTaskComplete('cron_last_weekly_leaderboard');
         report.leaderboards = "Executed";
       } catch (e) {
         console.error("Leaderboards failed", e);
       }
    }

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      report
    });

  } catch (error: any) {
    console.error("[MASTER CRON] Critical Failure:", error);
    return NextResponse.json(
      { success: false, error: error.message }, 
      { status: 500 }
    );
  }
}
