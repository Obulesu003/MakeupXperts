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

    // 1. Validate required fields (Phone is now OPTIONAL)
    // if (!phone || phone.length !== 10) { ... } // Removed strict check

    if (phone && phone.length !== 10) {
       return NextResponse.json(
        { error: "Phone number must be 10 digits" },
        { status: 400 },
      );
    }

    // 2. BACKEND VERIFICATION CHECK REMOVED
    // We are no longer enforcing SMS OTP for registration.
    // If phone is provided, we just save it. Verification can happen later if needed.

    // 3. Update user profile
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        phone: phone || null,
        // phoneVerified: new Date(), // Do not mark as verified since we didn't check OTP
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
