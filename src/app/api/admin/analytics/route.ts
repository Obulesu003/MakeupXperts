import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET /api/admin/analytics
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });

    if (user?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden - Admin access required" },
        { status: 403 },
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const periodDays = parseInt(searchParams.get("period") || "30");
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - periodDays);

    // Fetch all analytics data in parallel
    const [
      totalCustomers,
      activeCustomers,
      revenueData,
      totalBookings,
      avgReputation,
      tierCounts,
      statusCounts,
      topCustomers,
      recentAlerts,
    ] = await Promise.all([
      // Total customers
      prisma.user.count({
        where: { role: "CUSTOMER" },
      }),

      // Active customers (with bookings in period)
      prisma.user.count({
        where: {
          role: "CUSTOMER",
          bookings: {
            some: {
              createdAt: { gte: startDate },
            },
          },
        },
      }),

      // Total revenue
      prisma.user.aggregate({
        where: { role: "CUSTOMER" },
        _sum: { totalSpent: true },
      }),

      // Total bookings
      prisma.booking.count({
        where: {
          createdAt: { gte: startDate },
        },
      }),

      // Average reputation score
      prisma.user.aggregate({
        where: { role: "CUSTOMER" },
        _avg: { reputationScore: true },
      }),

      // Tier distribution
      prisma.user.groupBy({
        by: ["customerTier"],
        where: { role: "CUSTOMER" },
        _count: true,
      }),

      // Status distribution
      prisma.user.groupBy({
        by: ["customerStatus"],
        where: { role: "CUSTOMER" },
        _count: true,
      }),

      // Top customers
      prisma.user.findMany({
        where: { role: "CUSTOMER" },
        orderBy: { totalSpent: "desc" },
        take: 10,
        select: {
          id: true,
          name: true,
          email: true,
          customerTier: true,
          totalSpent: true,
          totalBookings: true,
          reputationScore: true,
        },
      }),

      // Recent alerts
      prisma.reputationAlert.findMany({
        where: { isResolved: false },
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      }),
    ]);

    // Calculate tier distribution percentages
    const tierDistribution = [
      "BRONZE",
      "SILVER",
      "GOLD",
      "PLATINUM",
      "VIP",
    ].map((tier) => {
      const found = tierCounts.find((t) => t.customerTier === tier);
      const count = found?._count || 0;
      return {
        tier,
        count,
        percentage: totalCustomers > 0 ? (count / totalCustomers) * 100 : 0,
      };
    });

    // Format status distribution
    const statusDistribution = [
      "ACTIVE",
      "WARNING",
      "RESTRICTED",
      "SUSPENDED",
      "BANNED",
    ].map((status) => {
      const found = statusCounts.find((s) => s.customerStatus === status);
      return {
        status,
        count: found?._count || 0,
      };
    });

    // Calculate average customer value
    const totalRevenue = Number(revenueData._sum.totalSpent || 0);
    const avgCustomerValue =
      totalCustomers > 0 ? totalRevenue / totalCustomers : 0;

    // 7. Monthly Stats (Last 6 Months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    // Group by month requires raw query or manual aggregation in application layer with Prisma
    // Since Prisma groupBy date is tricky, we'll fetch basic data and aggregate content-side
    const monthlyBookings = await prisma.booking.findMany({
      where: {
        createdAt: { gte: sixMonthsAgo },
      },
      select: {
        createdAt: true,
        amount: true,
        status: true,
      },
    });

    const monthlyStatsMap = new Map<
      string,
      { month: string; revenue: number; bookings: number }
    >();

    // Initialize last 6 months buckets
    for (let i = 0; i < 6; i++) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; // YYYY-MM
      const monthName = d.toLocaleString("default", { month: "short" });
      monthlyStatsMap.set(key, { month: monthName, revenue: 0, bookings: 0 });
    }

    monthlyBookings.forEach((b) => {
      const d = b.createdAt;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyStatsMap.has(key)) {
        const entry = monthlyStatsMap.get(key)!;
        entry.bookings += 1;
        if (b.status !== "CANCELLED" && b.status !== "DECLINED") {
          entry.revenue += Number(b.amount);
        }
      }
    });

    const monthlyStats = Array.from(monthlyStatsMap.values()).reverse(); // Oldest to Newest

    const data = {
      overview: {
        totalCustomers,
        activeCustomers,
        totalRevenue,
        totalBookings,
        avgReputationScore: avgReputation._avg.reputationScore || 0,
        avgCustomerValue,
      },
      tierDistribution,
      statusDistribution,
      topCustomers: topCustomers.map((c) => ({
        ...c,
        tier: c.customerTier,
      })),
      recentAlerts,
      monthlyStats,
    };

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
