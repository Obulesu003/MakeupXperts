import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { phone, area, city, occasions, referralSource } = body;

    // 1. Validate required fields
    if (!phone || phone.length !== 10) {
      return NextResponse.json(
        { error: "Valid phone number is required" },
        { status: 400 },
      );
    }

    // 2. BACKEND VERIFICATION CHECK
    // Ensure the phone number was actually verified via OTP
    const normalizedPhone = `+91${phone}`;
    const verificationRecord = await prisma.otpVerification.findUnique({
      where: {
        identifier_type: {
          identifier: normalizedPhone,
          type: "PHONE",
        },
      },
    });

    if (!verificationRecord || !verificationRecord.verified) {
      return NextResponse.json(
        { error: "Phone number not verified. Please verify OTP first." },
        { status: 400 },
      );
    }

    // Optional: Check if verification is too old (e.g. > 1 hour)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    if (verificationRecord.updatedAt < oneHourAgo) {
      return NextResponse.json(
        { error: "Verification expired. Please verify again." },
        { status: 400 },
      );
    }

    // 3. Update user profile
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        phone,
        phoneVerified: new Date(), // Mark explicitly as verified in User table too
        area,
        city: city || "Bangalore",
        isProfileComplete: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile completed successfully",
    });
  } catch (error) {
    console.error("Complete profile error:", error);
    return NextResponse.json(
      { error: "Failed to complete profile" },
      { status: 500 },
    );
  }
}
