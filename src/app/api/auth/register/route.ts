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
          error: "Validation Error",
          code: "VALIDATION_ERROR",
          details: validationResult.error.flatten(),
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
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 },
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        phone,
        address: location, // Storing location as address for now
        city: "Bangalore",
        area: area || location, // If area not explicitly sent, use location
        role: "CUSTOMER", // Security Patch: Force CUSTOMER role to prevent privilege escalation
      },
    });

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
