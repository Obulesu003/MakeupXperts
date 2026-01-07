// Customer Dashboard Overview API
// GET /api/customer/dashboard/overview

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  calculateCustomerTier,
  getTierBenefits,
  calculateTierProgress,
} from "@/lib/loyalty";
import { getLoyaltyPointsBalance } from "@/lib/analytics";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get user data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        customerAnalytics: true,
        bookings: {
          where: {
            status: { in: ["PENDING", "CONFIRMED"] },
          },
          orderBy: { eventDate: "asc" },
          take: 5,
          include: {
            artist: {
              select: {
                fullName: true,
                profilePicture: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get loyalty points balance
    const pointsData = await getLoyaltyPointsBalance(userId);

    // Calculate tier progress
    const tierProgress = calculateTierProgress(user);

    // Get active discounts
    const allActiveDiscounts = await prisma.customerDiscount.findMany({
      where: {
        userId,
        isActive: true,
        validUntil: { gt: new Date() },
      },
      orderBy: { validUntil: "asc" },
    });

    // Filter discounts where usedCount < maxUsage
    const activeDiscounts = allActiveDiscounts.filter(
      (d) => d.usedCount < d.maxUsage,
    );

    // Calculate spending trend (vs last month)
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);

    const lastMonthSpending = await prisma.booking.aggregate({
      where: {
        customerId: userId,
        status: "COMPLETED",
        createdAt: { gte: lastMonth },
      },
      _sum: { amount: true },
    });

    const previousMonth = new Date(lastMonth);
    previousMonth.setMonth(previousMonth.getMonth() - 1);

    const previousMonthSpending = await prisma.booking.aggregate({
      where: {
        customerId: userId,
        status: "COMPLETED",
        createdAt: { gte: previousMonth, lt: lastMonth },
      },
      _sum: { amount: true },
    });

    const spendingTrend =
      previousMonthSpending._sum.amount && Number(previousMonthSpending._sum.amount) > 0
        ? (Number(lastMonthSpending._sum.amount || 0) -
            Number(previousMonthSpending._sum.amount)) /
          Number(previousMonthSpending._sum.amount)
        : 0;

    // Overview cards data
    const overview = {
      totalSpent: {
        amount: user.totalSpent,
        trend: spendingTrend,
        progressToNextTier: tierProgress.progress,
      },
      activeBookings: {
        count: user.bookings.length,
        nextBooking: user.bookings[0] || null,
      },
      loyaltyPoints: {
        balance: pointsData.success ? pointsData.total : 0,
        expiringSoon: pointsData.success ? pointsData.expiringSoon : 0,
      },
      reputation: {
        score: user.reputationScore,
        status: user.customerStatus,
        tier: user.customerTier,
      },
    };

    // Loyalty status
    const tierBenefits = getTierBenefits(user.customerTier as any);
    const loyaltyStatus = {
      currentTier: user.customerTier,
      tierBenefits,
      progress: tierProgress,
      activeDiscounts: activeDiscounts.map((d) => ({
        code: d.code,
        discountType: d.discountType,
        discountValue: d.discountValue,
        validUntil: d.validUntil,
        usedCount: d.usedCount,
        maxUsage: d.maxUsage,
        reason: d.reason,
      })),
    };

    return NextResponse.json({
      success: true,
      overview,
      loyaltyStatus,
      user: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        profilePicture: user.profilePicture,
        registrationDate: user.registrationDate,
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard overview:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
