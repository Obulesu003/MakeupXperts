import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getLeaderboard, getUserRank } from "@/lib/gamification";

// GET /api/customer/leaderboard/[category]
export async function GET(
  request: NextRequest,
  props: { params: Promise<{ category: string }> },
) {
  const params = await props.params;
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { category } = params;
    const searchParams = request.nextUrl.searchParams;
    const period = searchParams.get("period") || "ALL_TIME";
    const limit = parseInt(searchParams.get("limit") || "10");

    // Validate category
    const validCategories = [
      "SPENDING",
      "BOOKINGS",
      "REVIEWS",
      "REFERRALS",
      "POINTS",
    ];
    if (!validCategories.includes(category.toUpperCase())) {
      return NextResponse.json({ error: "Invalid category" }, { status: 400 });
    }

    // Validate period
    const validPeriods = ["MONTHLY", "YEARLY", "ALL_TIME"];
    if (!validPeriods.includes(period.toUpperCase())) {
      return NextResponse.json({ error: "Invalid period" }, { status: 400 });
    }

    const result = await getLeaderboard(
      category.toUpperCase() as any,
      period.toUpperCase() as any,
      limit,
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || "Failed to fetch leaderboard" },
        { status: 500 },
      );
    }

    // Get current user's rank
    const userId = session.user.id;
    const userRank = await getUserRank(
      userId,
      category.toUpperCase() as any,
      period.toUpperCase() as any,
    );

    return NextResponse.json({
      success: true,
      leaderboard: result.leaderboard,
      userRank: userRank.success ? userRank : null,
      category: category.toUpperCase(),
      period: period.toUpperCase(),
    });
  } catch (error) {
    console.error("Error in leaderboard API:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
