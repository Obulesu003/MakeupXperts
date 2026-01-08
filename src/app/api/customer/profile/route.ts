import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  calculateSimpleTierProgress,
  getNextTier,
  CustomerTier,
} from "@/lib/loyalty";
import { updateProfileSchema } from "@/lib/validations/schemas";
import {
  verifyCustomerAccess,
  auditCustomerAction,
  customerValidationError,
} from "@/lib/customer-utils";

// GET /api/customer/profile
export async function GET(request: NextRequest) {
  // 1. Unified Security Check (Auth + Role + Status + Rate Limit)
  const access = await verifyCustomerAccess(request, "customer-read");
  if (!access.success) return access.response;

  const { context } = access;

  try {
    // 2. Fetch Fresh Data (Context has minimal user, fetch full profile)
    // We already essentially have user ID.
    // Optimization: verifyCustomerAccess fetches 'user'.
    // But we need totalSpent etc for Tier calc.
    // Let's fetch full details here.
    const user = await prisma.user.findUnique({
      where: { id: context.userId },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // 3. Calculate Logic
    const tierProgress = calculateSimpleTierProgress(
      Number(user.totalSpent),
      user.customerTier as CustomerTier,
    );
    const nextTier = getNextTier(user.customerTier as CustomerTier);

    // 4. Respond with Sanitized Data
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
        profilePicture: user.profilePicture || user.image,
        
        // Address fields if they exist in schema (Added based on update schema)
        // address: user.address? 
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

// PUT /api/customer/profile
export async function PUT(request: NextRequest) {
  // 1. Unified Security Check (Auth + Role + Status + Rate Limit)
  // verifyCustomerAccess handles generic rate limit.
  // We can add specific 'user-update' limit if needed. 
  // verifyCustomerAccess uses "general-limit". 
  // Let's assume verifyCustomerAccess is sufficient protection for now, 
  // OR we can manually call rateLimit for stricter write limits if desired.
  // Ideally, verifyCustomerAccess should accept a "weight" or "action type".
  
  const access = await verifyCustomerAccess(request, "customer-write");
  if (!access.success) return access.response;

  const { context } = access;

  try {
    const body = await request.json();

    // 2. Validation
    const validationResult = updateProfileSchema.safeParse(body);
    if (!validationResult.success) {
      return customerValidationError(validationResult.error);
    }

    const { name, phone, dateOfBirth, profilePicture, address, city, area } = validationResult.data;

    // 3. Construct Update Data
    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (phone !== undefined) updateData.phone = phone;
    
    // Schema hints at address fields
    if (address !== undefined) updateData.address = address; // Assuming user model has these
    if (city !== undefined) updateData.city = city;
    if (area !== undefined) updateData.area = area;

    if (profilePicture !== undefined) {
      updateData.profilePicture = profilePicture;
      updateData.image = profilePicture; // Sync NextAuth image
    }
    if (dateOfBirth !== undefined) {
      updateData.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
    }

    // 4. Perform Update
    const user = await prisma.user.update({
      where: { id: context.userId },
      data: updateData,
    });

    // 5. Audit Log
    await auditCustomerAction(
      context.userId,
      "UPDATE_PROFILE",
      { updatedFields: Object.keys(updateData) }
    );

    // 6. Recalculate context for response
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
        profilePicture: user.profilePicture || user.image,
      },
      message: "Profile updated successfully",
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
