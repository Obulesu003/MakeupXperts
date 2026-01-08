import { NextRequest, NextResponse } from "next/server";
import { processQueue } from "@/lib/queue";
import { sendSMS } from "@/lib/smsNotifications";
import { logger } from "@/lib/logger";
import { GET as runWeeklyPayouts } from "../weekly-payouts/route";
import { redis } from "@/lib/redis";

import { getClientIp } from "@/lib/rate-limit";

/**
 * CRON: Process background SMS Queue
 * Call this every minute
 */
export async function GET(request: NextRequest) {
  // Authorization: CRON_SECRET required
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  const isDev = process.env.NODE_ENV === "development";

  // fail closed if secret is missing in production
  if (!cronSecret && !isDev) {
     logger.error("[CRON] CRON_SECRET is not defined in environment variables");
     return new NextResponse("Configuration Error", { status: 500 });
  }

  // Strict check
  if (authHeader !== `Bearer ${cronSecret}` && !isDev) {
    logger.warn("[CRON] Unauthorized access attempt", { ip: getClientIp(request) }); 
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // --- Sub-Job: Weekly Payouts (Monday 9 AM) ---
  const now = new Date();
  // check if Monday (1) and Hour is 9 AM
  if (now.getDay() === 1 && now.getHours() === 9) {
    // Idempotency: Run only once per day
    const payoutKey = `payout:run:${now.toISOString().split('T')[0]}`;
    const alreadyRun = await redis.get(payoutKey);
    
    if (!alreadyRun) {
      logger.info("[CRON] Triggering Weekly Payouts...");
      await redis.set(payoutKey, "true", "EX", 86400); // Expires in 24h
      // Fire and forget (don't block queue processing)
      runWeeklyPayouts(request).catch(e => logger.error("[CRON] Payout failed", e));
    }
  }
  // ---------------------------------------------

  try {
    const batchSize = 50; // Process 50 SMS per run

    const result = await processQueue(batchSize, async (job) => {
      if (job.type === "SMS") {
        const { to, message } = job.data as { to: string; message: string };
        const response = await sendSMS(to, message); // Already has Circuit Breaker
        return response.success;
      }
      return false;
    });

    logger.info("Processed SMS Queue", result);
    return NextResponse.json(result);
  } catch (error) {
    logger.error("Cron Queue Error", error);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
