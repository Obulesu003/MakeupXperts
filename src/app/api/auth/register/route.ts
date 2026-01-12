import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/validations/schemas";

export async function POST(request: NextRequest) {
  // Rate Limiting
  const ip = getClientIp(request);
  const limit = await rateLimit(ip, "register");
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfter);
  }

  try {
    const body = await request.json();

    // Zod Validation
    const validationResult = registerSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          details: validationResult.error.issues,
        },
        { status: 400 },
      );
    }

    const { email, password, fullName, phone, location, area, referralSource } =
      validationResult.data;

    // Check if user exists
    const existing = await prisma.user.findUnique({
      where: { email },
    });

    if (existing) {
      // SMART RESUME: If user exists but profile is incomplete (e.g. abandoned Google signup)
      // Allow taking over the account if we are registering. 
      // NOTE: Frontend has already verified Email OTP at this point.
      if (!existing.isProfileComplete) {
         // Update the existing user with new details (password, name, etc)
         const hashedPassword = await bcrypt.hash(password, 12);
         
         const updatedUser = await prisma.user.update({
            where: { id: existing.id },
            data: {
               password: hashedPassword,
               name: fullName,
               phone: phone || existing.phone,
               address: location || existing.address,
               area: area || existing.area || existing.city,
               role: "CUSTOMER", // Ensure role is correct, will be upgraded to ARTIST later
               authProvider: existing.authProvider === 'google' ? 'google' : 'credentials', 
               // If they are switching to credentials, we should probably set it to credentials?
               // But let's keep google if they had it, so they can still sign in with google.
            }
         });
         
         return NextResponse.json({
            message: "Account resumed successfully",
            userId: updatedUser.id
         }, { status: 200 });
      }

      return NextResponse.json(
        { error: "Email already registered. Please login." },
        { status: 400 },
      );
    }

    // Hash password
    // OPTIMIZATION: Reduced salt rounds from 12 to 10 for performance. 
    // 10 is still secure (industry standard) but ~4x faster than 12.
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    // Generate unique referral code
    // Format: MX-[First 3 chars of name]-[Random 4 chars]
    const cleanName = fullName.replace(/[^a-zA-Z]/g, "").toUpperCase().substring(0, 3);
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    const referralCode = `MX-${cleanName}-${randomSuffix}`; // e.g. MX-JOH-X9Y2

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name: fullName, 
        phone,
        address: location,
        city: "Bangalore",
        area: area || location,
        role: "CUSTOMER",
        referralCode, // Add generated code
        // Initialize loyalty points for new users
        loyaltyPointsBalance: 50, // Welcome bonus
      },
    });

    // Send Welcome Email
    try {
        const { sendWelcomeEmail } = await import("@/lib/gmailEmail");
        await sendWelcomeEmail(email, fullName);
    } catch (err) {
        console.error("Welcome email failed:", err);
    }

    return NextResponse.json(
      {
        message: "User created successfully",
        userId: user.id,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
