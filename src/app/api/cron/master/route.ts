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
    // === PARALLEL EXECUTION PLAN ===
    // We start all applicable tasks simultaneously to minimize runtime.
    // Vercel Hobby limit is 10s (default) or 60s (configured).
    // Parallel execution ensures we stay within limits.

    const tasks: Promise<any>[] = [];
    const taskNames: string[] = [];

    // Helper to track tasks
    const addTask = (name: string, promise: Promise<any>) => {
      taskNames.push(name);
      tasks.push(promise);
    };

    // 1. Always Run (High Frequency)
    addTask("processQueue", runProcessQueue(request));
    addTask("expireUnpaid", runExpireUnpaid(request));
    addTask("cleanupFlashSales", runCleanupFlashSales(request));
    addTask("behaviorDetection", runBehaviorDetection(request));

    // 2. Daily Tasks Logic
    addTask("dailyTasks", (async () => {
      if (await shouldRunTask('cron_last_daily_run', 'DAILY')) {
        console.log("[MASTER CRON] Triggering Daily Tasks");
        await Promise.all([
          runActivateCampaigns(request),
          runExpireVouchers(request)
        ]);
        await markTaskComplete('cron_last_daily_run');
        return "Executed";
      }
      return "Skipped";
    })());

    // 3. Morning Tasks Logic
    addTask("morningTasks", (async () => {
      const n = new Date();
      if (n.getUTCHours() >= 4 && await shouldRunTask('cron_last_morning_run', 'DAILY')) {
         console.log("[MASTER CRON] Triggering Morning Tasks");
         await runSpecialOffers(request);
         await markTaskComplete('cron_last_morning_run');
         return "Executed";
      }
      return "Skipped";
    })());

    // 4. Weekly Payouts Logic
    addTask("weeklyPayouts", (async () => {
       const n = new Date();
       // Run on Monday (Day 1) after 4 AM UTC
       if (await shouldRunTask('cron_last_weekly_payout', 'WEEKLY', 1)) {
          if (n.getUTCHours() >= 4) {
             console.log("[MASTER CRON] Triggering Weekly Payouts");
             await runWeeklyPayouts(request);
             await markTaskComplete('cron_last_weekly_payout');
             return "Executed";
          }
       }
       return "Skipped";
    })());

    // 5. Weekly Leaderboards Logic
    addTask("leaderboards", (async () => {
       // Run on Sunday (Day 0)
       if (await shouldRunTask('cron_last_weekly_leaderboard', 'WEEKLY', 0)) {
          console.log("[MASTER CRON] Triggering Leaderboards");
          await runUpdateLeaderboards(request);
          await markTaskComplete('cron_last_weekly_leaderboard');
          return "Executed";
       }
       return "Skipped";
    })());

    // === AWAIT ALL ===
    console.log(`[MASTER CRON] Starting ${tasks.length} parallel task groups...`);
    
    const results = await Promise.allSettled(tasks);
    
    results.forEach((res, index) => {
      const name = taskNames[index];
      if (res.status === 'fulfilled') {
        // Some handlers return NextResponse, some strings (our wrappers above)
        // If it's a Response object, we want the status or simple "OK"
        const val = res.value;
        if (val && typeof val === 'object' && 'status' in val) {
             report[name] = `Status: ${val.status}`;
        } else {
             report[name] = val;
        }
      } else {
        console.error(`[MASTER CRON] Task '${name}' Failed:`, res.reason);
        report[name] = `FAILED: ${res.reason?.message || "Unknown error"}`;
      }
    });

    console.log("[MASTER CRON] Finished.", report);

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
