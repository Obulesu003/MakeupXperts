import { NextRequest, NextResponse } from "next/server";
import twilio from "twilio";
import { prisma } from "@/lib/prisma";

// Env vars
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioPhone = process.env.TWILIO_PHONE_NUMBER;

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function formatPhone(phone: string): string {
  // Remove all non-digits
  const digits = phone.replace(/\D/g, "");
  // Add India country code if not present
  if (digits.length === 10) {
    return `+91${digits}`;
  }
  if (!digits.startsWith("91") && digits.length === 10) {
    return `+91${digits}`;
  }
  return `+${digits}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { phone, action, otp: providedOtp } = body;

    if (!phone) {
      return NextResponse.json(
        { error: "Phone number is required" },
        { status: 400 },
      );
    }

    const formattedPhone = formatPhone(phone);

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
      // 1. Rate Limit / Brute Force Protection (Optional but recommended)
      // Check existing record
      const existing = await prisma.otpVerification.findUnique({
        where: { identifier_type: { identifier: formattedPhone, type: "PHONE" } },
      });

      // If requested too recently (e.g. 1 min), block? (skipping for user simplicity, but adding attempts reset)

      // 2. Generate OTP
      const otp = generateOTP();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // 3. Store in DB (Upsert)
      await prisma.otpVerification.upsert({
        where: { identifier_type: { identifier: formattedPhone, type: "PHONE" } },
        update: {
          otp,
          expiresAt,
          verified: false,
          attempts: 0, // Reset attempts on new OTP
        },
        create: {
          identifier: formattedPhone,
          type: "PHONE",
          otp,
          expiresAt,
          verified: false,
          attempts: 0,
        },
      });

      // 4. Send SMS via Twilio
      if (!accountSid || !authToken || !twilioPhone) {
        // Development mode - log OTP to console
        // Development mode - log OTP to console (SAFE: Dev only)
        if (process.env.NODE_ENV === "development") {
           console.log(`[DEV] Phone OTP for ${formattedPhone}: ${otp}`);
        }
        return NextResponse.json({
          success: true,
          message: "OTP sent (dev mode - check console)",
          devOtp: process.env.NODE_ENV === "development" ? otp : undefined,
        });
      }

      const client = twilio(accountSid, authToken);

      await client.messages.create({
        body: `Your Makeup Xperts verification code is: ${otp}. Valid for 10 minutes.`,
        from: twilioPhone,
        to: formattedPhone,
      });

      return NextResponse.json({
        success: true,
        message: "OTP sent to your phone",
      });

    } else if (action === "verify") {
      // 1. Fetch OTP Record
      const record = await prisma.otpVerification.findUnique({
        where: { identifier_type: { identifier: formattedPhone, type: "PHONE" } },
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

      // 3. Check Attempts (Brute Force Protection)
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

      // 5. Mark Verified (or delete)
      // We mark as verified so registration can check it, but usually we verify during registration?
      // Actually registration verifies against this table.
      await prisma.otpVerification.update({
        where: { id: record.id },
        data: { verified: true },
      });

      return NextResponse.json({ success: true, verified: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Phone OTP error:", error);
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 },
    );
  }
}
