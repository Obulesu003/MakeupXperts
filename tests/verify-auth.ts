import { NextRequest, NextResponse } from "next/server";
import { POST as sendOtp } from "../src/app/api/auth/send-otp/route";
import { POST as verifyOtp } from "../src/app/api/auth/verify-otp/route";
import { POST as register } from "../src/app/api/auth/register/route";
import { prisma } from "../src/lib/prisma";

// Mock NextRequest
class MockRequest extends Request {
  constructor(body: any, headers: any = {}) {
    super("http://localhost:3000", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "127.0.0.1",
        ...headers,
      },
      body: JSON.stringify(body),
    });
  }
}

async function runTests() {
  console.log("🚀 Starting Auth & Security Verification...");

  const testPhone = "9876543210";
  const testEmail = "test@example.com";
  let otpCode = "";

  // 1. Test Send OTP (Rate Limit Check)
  console.log("\nTesting Send OTP Rate Limits...");
  for (let i = 1; i <= 5; i++) {
    const req = new MockRequest({ identifier: testPhone, type: "PHONE" });
    const res = await sendOtp(req as any);
    const data = await res.json();
    console.log(`Attempt ${i}: Status ${res.status} - ${JSON.stringify(data)}`);
    
    if (res.status === 200 && !otpCode) {
      // Try to extract OTP from console logs? 
      // In dev mode, azureOtp logs to console. 
      // Since we can't easily capture it here without hooking stdout, 
      // we'll rely on reading it from the DB for the verify step.
    }
  }

  // 2. Retrieve OTP from DB for Verification Test
  console.log("\nRetrieving generated OTP from DB...");
  const otpRecord = await prisma.otpVerification.findFirst({
    where: { identifier: `+91${testPhone}` },
    orderBy: { createdAt: "desc" }
  });

  if (otpRecord) {
    otpCode = otpRecord.otp;
    console.log(`Found OTP: ${otpCode}`);
  } else {
    console.error("Failed to retrieve OTP from DB. Skipping verify tests.");
  }

  // 3. Test Verify OTP
  if (otpCode) {
    console.log("\nTesting Verify OTP...");
    const req = new MockRequest({ identifier: testPhone, type: "PHONE", otp: otpCode });
    const res = await verifyOtp(req as any);
    const data = await res.json();
    console.log(`Verify OTP: Status ${res.status} - ${JSON.stringify(data)}`);
  }

  // 4. Test Registration Input Validation
  console.log("\nTesting Registration Input Validation...");
  const invalidUser = {
    email: "not-an-email",
    password: "123", // too short
    fullName: "A", // too short
    phone: "123" // invalid
  };
  const regReq = new MockRequest(invalidUser);
  const regRes = await register(regReq as any);
  const regData = await regRes.json();
  console.log(`Invalid Registration: Status ${regRes.status} - ${JSON.stringify(regData.error || regData)}`);

  console.log("\n✅ Verification Complete.");
}

runTests()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
