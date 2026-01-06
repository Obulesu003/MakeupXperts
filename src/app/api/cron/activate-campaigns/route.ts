import { NextRequest, NextResponse } from "next/server";
import { checkAndActivateCampaigns } from "@/lib/campaigns";

// GET /api/cron/activate-campaigns
export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization");
    if (
      process.env.CRON_SECRET &&
      authHeader !== `Bearer ${process.env.CRON_SECRET}`
    ) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("[CRON] Checking and activating campaigns...");
    const result = await checkAndActivateCampaigns();

    if (!result.success) {
      console.error("[CRON] Campaign activation failed:", result.error);
      return NextResponse.json(
        { error: "Failed to activate campaigns" },
        { status: 500 },
      );
    }

    console.log(
      `[CRON] Campaigns updated: ${result.activated} activated, ${result.deactivated} deactivated`,
    );
    return NextResponse.json({
      success: true,
      activated: result.activated,
      deactivated: result.deactivated,
      notified: result.notified,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[CRON] Error activating campaigns:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
