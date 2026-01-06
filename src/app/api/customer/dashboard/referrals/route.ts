// Customer Referrals API
// GET /api/customer/dashboard/referrals

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateReferralCode } from "@/lib/loyalty";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    // Get or create referral code
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        referralCode: true,
        name: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Generate referral code if doesn't exist
    if (!user.referralCode) {
      const newCode = generateReferralCode(user.name || "USER");
      await prisma.user.update({
        where: { id: userId },
        data: { referralCode: newCode },
      });
      user.referralCode = newCode;
    }

    // Get referrals sent (users who used this code)
    const referrals = await prisma.user.findMany({
      where: {
        referredBy: user.referralCode,
      },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        totalBookings: true,
      },
      orderBy: { createdAt: "desc" },
    });

    // Get rewards earned from referrals
    const referralRewards = await prisma.loyaltyPoint.findMany({
      where: {
        userId,
        type: "REFERRAL",
      },
      orderBy: { createdAt: "desc" },
    });

    // Calculate total rewards
    const totalRewards = referralRewards.reduce((sum, r) => sum + r.points, 0);

    // Get successful referrals (those who made at least 1 booking)
    const successfulReferrals = referrals.filter((r) => r.totalBookings > 0);

    return NextResponse.json({
      success: true,
      referralCode: user.referralCode,
      referrals: {
        total: referrals.length,
        successful: successfulReferrals.length,
        list: referrals.map((r) => ({
          name: r.name,
          joinedDate: r.createdAt,
          bookings: r.totalBookings,
          status: r.totalBookings > 0 ? "Active" : "Pending",
        })),
      },
      rewards: {
        total: totalRewards,
        history: referralRewards.map((r) => ({
          points: r.points,
          reason: r.reason,
          createdAt: r.createdAt,
        })),
      },
    });
  } catch (error) {
    console.error("Error fetching referral data:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
