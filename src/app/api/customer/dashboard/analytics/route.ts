// Customer Spending Analytics API
// GET /api/customer/dashboard/analytics

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get monthly spending for last 12 months
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const monthlyBookings = await prisma.booking.findMany({
      where: {
        customerId: userId,
        status: "COMPLETED",
        createdAt: { gte: twelveMonthsAgo },
      },
      select: {
        amount: true,
        createdAt: true,
      },
    });

    // Group by month
    const monthlySpending: { [key: string]: number } = {};
    monthlyBookings.forEach((booking) => {
      const monthKey = `${booking.createdAt.getFullYear()}-${String(
        booking.createdAt.getMonth() + 1,
      ).padStart(2, "0")}`;
      monthlySpending[monthKey] =
        (monthlySpending[monthKey] || 0) + Number(booking.amount);
    });

    // Calculate average monthly spend
    const months = Object.keys(monthlySpending).length || 1;
    const totalSpent = Object.values(monthlySpending).reduce(
      (sum, amount) => sum + amount,
      0,
    );
    const avgMonthlySpend = totalSpent / months;

    // Find highest spending month
    const highestMonth = Object.entries(monthlySpending).reduce(
      (max, [month, amount]) => (amount > max.amount ? { month, amount } : max),
      { month: "", amount: 0 },
    );

    // Get spending breakdown by service type
    const serviceBreakdown = await prisma.booking.groupBy({
      by: ["serviceType"],
      where: {
        customerId: userId,
        status: "COMPLETED",
      },
      _sum: { amount: true },
      _count: true,
    });

    // Get spending breakdown by artist
    const artistBreakdown = await prisma.booking.groupBy({
      by: ["artistId"],
      where: {
        customerId: userId,
        status: "COMPLETED",
      },
      _sum: { amount: true },
      _count: true,
      orderBy: { _sum: { amount: "desc" } },
      take: 5,
    });

    const topArtists = await prisma.artist.findMany({
      where: {
        id: { in: artistBreakdown.map((a) => a.artistId) },
      },
      select: {
        id: true,
        fullName: true,
        profilePicture: true,
      },
    });

    // Calculate discounts saved
    const discountsUsed = await prisma.customerDiscount.findMany({
      where: {
        userId,
        usedCount: { gt: 0 },
      },
      select: {
        discountType: true,
        discountValue: true,
        usedCount: true,
      },
    });

    let totalSaved = 0;
    discountsUsed.forEach((discount) => {
      if (discount.discountType === "PERCENTAGE") {
        // Estimate based on average booking value
        const avgBookingValue = totalSpent / (monthlyBookings.length || 1);
        totalSaved +=
          (avgBookingValue * Number(discount.discountValue) * discount.usedCount) / 100;
      } else if (discount.discountType === "FIXED_AMOUNT") {
        totalSaved += Number(discount.discountValue) * discount.usedCount;
      }
    });

    // Get user data for financial summary
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        totalSpent: true,
        totalBookings: true,
        lifetimeValue: true,
      },
    });

    // Calculate projected annual spend
    const avgBookingValue = user
      ? Number(user.totalSpent) / (user.totalBookings || 1)
      : 0;
    const bookingsPerMonth = user ? user.totalBookings / months : 0;
    const projectedAnnualSpend = avgBookingValue * bookingsPerMonth * 12;

    return NextResponse.json({
      success: true,
      monthlySpending: {
        data: monthlySpending,
        avgMonthlySpend,
        highestMonth,
      },
      spendingBreakdown: {
        byService: serviceBreakdown.map((s) => ({
          serviceType: s.serviceType,
          amount: Number(s._sum.amount || 0),
          count: s._count,
        })),
        byArtist: artistBreakdown.map((a) => {
          const artist = topArtists.find((ta) => ta.id === a.artistId);
          return {
            artistId: a.artistId,
            artistName: artist?.fullName || "Unknown",
            artistPicture: artist?.profilePicture,
            amount: Number(a._sum.amount || 0),
            count: a._count,
          };
        }),
      },
      financialSummary: {
        totalSpent: Number(user?.totalSpent || 0),
        totalSaved,
        avgBookingValue,
        projectedAnnualSpend,
      },
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
