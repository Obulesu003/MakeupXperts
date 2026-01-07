import { NextRequest, NextResponse } from "next/server";
import { verifyOTP } from "@/lib/azureOtp";

import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  // Rate limiting - 5 verification attempts per minute
  const ip = getClientIp(request);
  const { allowed, retryAfter } = await rateLimit(ip, "otp"); // Sharing 'otp' limit or separate? Using 'otp' bucket from rate-limit.ts which is 3/min might be too tight for verify if shared. 
  // Wait, verify is often retried. Let's look at rate-limit.ts again. 
  // otp: { windowMs: 60 * 1000, maxRequests: 3 }
  // login: { windowMs: 60 * 1000, maxRequests: 5 }
  // I should probably use 'login' bucket or a new 'verify' bucket. 
  // Let's use 'login' for verification attempts as it allows 5.
  
  const limit = await rateLimit(ip, "login"); 
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfter);
  }
  try {
    const { identifier, type, otp } = await request.json();

    if (!identifier || !type || !otp) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 },
      );
    }

    if (type !== "EMAIL" && type !== "PHONE") {
      return NextResponse.json(
        { error: "Type must be EMAIL or PHONE" },
        { status: 400 },
      );
    }

    const result = await verifyOTP(identifier, type, otp);

    if (result.success) {
      return NextResponse.json({ success: true, message: result.message });
    } else {
      return NextResponse.json(
        { success: false, error: result.message },
        { status: 400 },
      );
    }
  } catch (error) {
    console.error("Verify OTP error:", error);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
