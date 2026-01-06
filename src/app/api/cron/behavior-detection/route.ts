import { NextRequest, NextResponse } from "next/server";
import { runScheduledBehaviorDetection } from "@/lib/behaviorDetection";

// GET /api/cron/behavior-detection
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    if (
      process.env.CRON_SECRET &&
      authHeader !== `Bearer ${process.env.CRON_SECRET}`
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[CRON] Running scheduled behavior detection...");
    const result = await runScheduledBehaviorDetection();

    if (!result.success) {
      console.error("[CRON] Behavior detection failed:", result.error);
      return NextResponse.json(
        { error: "Failed to run behavior detection" },
        { status: 500 },
      );
    }

    if (result.success) {
      console.log(
        `[CRON] Behavior detection completed: ${result.checkedCustomers} customers checked`,
      );
      return NextResponse.json({
        success: true,
        customersChecked: result.checkedCustomers,
        flaggedCustomers: result.flaggedCustomers,
        results: result.results,
        timestamp: new Date().toISOString(),
      });
    } else {
      // Should be handled by if (!result.success) block above, but for TS correctness:
      return NextResponse.json({ error: "Failed" }, { status: 500 });
    }
  } catch (error) {
    console.error("[CRON] Error running behavior detection:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
