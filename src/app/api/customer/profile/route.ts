import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import {
  calculateSimpleTierProgress,
  getNextTier,
  CustomerTier,
} from "@/lib/loyalty";
import { updateProfileSchema } from "@/lib/validations/schemas";

// GET /api/customer/profile
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Calculate tier progress
    const tierProgress = calculateSimpleTierProgress(
      Number(user.totalSpent),
      user.customerTier as CustomerTier,
    );
    const nextTier = getNextTier(user.customerTier as CustomerTier);

    return NextResponse.json({
      success: true,
      profile: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        dateOfBirth: user.dateOfBirth?.toISOString().split("T")[0],
        tier: user.customerTier,
        status: user.customerStatus,
        reputationScore: user.reputationScore,
        loyaltyPoints: user.loyaltyPointsBalance,
        totalBookings: user.totalBookings,
        totalSpent: user.totalSpent,
        tierProgress,
        nextTier,
        memberSince: user.createdAt.toISOString(),
        referralCode: user.referralCode,
      },
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

// PUT /api/customer/profile
export async function PUT(request: NextRequest) {
  // Rate Limiting
  const ip = getClientIp(request);
  const { allowed, retryAfter } = await rateLimit(ip, "user-update");
  if (!allowed) {
    return rateLimitResponse(retryAfter);
  }
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();

    // Zod Validation
    const validationResult = updateProfileSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation Error",
          code: "VALIDATION_ERROR",
          details: validationResult.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { name, phone, dateOfBirth } = validationResult.data;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    if (dateOfBirth !== undefined) {
      updateData.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
    }

    const user = await prisma.user.update({
      where: { id: session.user.id },
      data: updateData,
    });

    const tierProgress = calculateSimpleTierProgress(
      Number(user.totalSpent),
      user.customerTier as CustomerTier,
    );
    const nextTier = getNextTier(user.customerTier as CustomerTier);

    return NextResponse.json({
      success: true,
      profile: {
        name: user.name,
        email: user.email,
        phone: user.phone,
        dateOfBirth: user.dateOfBirth?.toISOString().split("T")[0],
        tier: user.customerTier,
        status: user.customerStatus,
        reputationScore: user.reputationScore,
        loyaltyPoints: user.loyaltyPointsBalance,
        totalBookings: user.totalBookings,
        totalSpent: user.totalSpent,
        tierProgress,
        nextTier,
        memberSince: user.createdAt.toISOString(),
        referralCode: user.referralCode,
      },
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
