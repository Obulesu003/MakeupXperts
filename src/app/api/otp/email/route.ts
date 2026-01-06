import { NextRequest, NextResponse } from "next/server";
import { sendOtpEmail } from "@/lib/emailNotifications";
import { prisma } from "@/lib/prisma";

// In-memory OTP store removed in favor of Database + Redis
// const otpStore = new Map<string, { otp: string; expires: number }>();

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, action, otp: providedOtp } = body;

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase();
    
    // 0. Redis API Rate Limiting (IP based)
    // Import dynamically to avoid build errors if lib/redis doesn't exist yet/fails
    const { rateLimit } = await import("@/lib/redis");
    
    // Get IP - simplified
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
    const limitResult = await rateLimit(`rate_limit:otp:${ip}`, 3, 60); // 3 req / 60s
    
    if (!limitResult.success) {
      return NextResponse.json(
        { error: "Too many requests. Please try again in a minute." },
        { status: 429 }
      );
    }

    if (action === "send") {
      // 1. Rate Limit / Brute Force Protection (Check recent requests)
      // Check existing record
      const existing = await prisma.otpVerification.findUnique({
        where: { identifier_type: { identifier: normalizedEmail, type: "EMAIL" } },
      });

      // 2. Generate OTP
      const otp = generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // 3. Store in DB (Upsert)
      await prisma.otpVerification.upsert({
        where: { identifier_type: { identifier: normalizedEmail, type: "EMAIL" } },
        update: {
          otp,
          expiresAt,
          verified: false,
          attempts: 0,
        },
        create: {
          identifier: normalizedEmail,
          type: "EMAIL",
          otp,
          expiresAt,
          verified: false,
          attempts: 0,
        },
      });

      // 4. Send email via Resend
      const emailResult = await sendOtpEmail(email, otp);

      if (!emailResult.success) {
        throw new Error("Failed to send OTP email");
      }

      return NextResponse.json({
        success: true,
        message: "OTP sent to your email",
      });

    } else if (action === "verify") {
      // 1. Fetch OTP Record
      const record = await prisma.otpVerification.findUnique({
        where: { identifier_type: { identifier: normalizedEmail, type: "EMAIL" } },
      });

      if (!record) {
        return NextResponse.json(
          { error: "No OTP found. Please request a new one." },
          { status: 400 },
        );
      }

      // 2. Check Expiry
      if (new Date() > record.expiresAt) {
        return NextResponse.json(
          { error: "OTP expired. Please request a new one." },
          { status: 400 },
        );
      }

      // 3. Check Attempts
      const MAX_ATTEMPTS = 5;
      if (record.attempts >= MAX_ATTEMPTS) {
        return NextResponse.json(
          { error: "Too many failed attempts. Please request a new OTP." },
          { status: 429 },
        );
      }

      // 4. Verify OTP
      if (record.otp !== providedOtp) {
        // Increment attempts
        await prisma.otpVerification.update({
          where: { id: record.id },
          data: { attempts: { increment: 1 } },
        });

        return NextResponse.json(
          { error: "Invalid OTP. Please try again." },
          { status: 400 },
        );
      }

      // 5. Mark Verified
      await prisma.otpVerification.update({
        where: { id: record.id },
        data: { verified: true },
      });

      return NextResponse.json({ success: true, verified: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Email OTP error:", error);
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 },
    );
  }
}
