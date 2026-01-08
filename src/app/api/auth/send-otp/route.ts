import { NextRequest, NextResponse } from "next/server";
import { sendEmailOTP, sendSmsOTP } from "@/lib/azureOtp";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
    // 1. IP Rate Limit (Existing)
    const ip = getClientIp(request);
    const ipLimit = await rateLimit(ip, "otp");
    if (!ipLimit.allowed) {
        return rateLimitResponse(ipLimit.retryAfter);
    }

    try {
        const { identifier, type } = await request.json();

        if (!identifier || !type) {
            return NextResponse.json(
                { error: "Missing identifier or type" },
                { status: 400 },
            );
        }

        // 2. Identifier Rate Limit (New Cost Protection)
        // Prevent spamming a single victim (SMS Bombing) or draining budget on one number
        // Key: "otp:phone:+91999..."
        const identifierKey = `otp:${type.toLowerCase()}:${identifier}`;
        const identifierLimit = await rateLimit(identifierKey, "otp"); // Shares same "otp" limit config (e.g. 3/min)
        if (!identifierLimit.allowed) {
             return NextResponse.json(
                { error: "Too many OTP requests for this number/email. Please wait." },
                { status: 429 }
             );
        }

        if (type !== "EMAIL" && type !== "PHONE") {
            return NextResponse.json(
                { error: "Type must be EMAIL or PHONE" },
                { status: 400 },
            );
        }

        let result;
        if (type === "EMAIL") {
            // Validate email format
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(identifier)) {
                return NextResponse.json(
                    { error: "Invalid email format" },
                    { status: 400 },
                );
            }
            result = await sendEmailOTP(identifier);
        } else {
            // Validate phone format (Indian)
            const phoneDigits = identifier.replace(/\D/g, "");
            if (phoneDigits.length < 10) {
                return NextResponse.json(
                    { error: "Invalid phone number" },
                    { status: 400 },
                );
            }
            result = await sendSmsOTP(identifier);
        }

        if (result.success) {
            return NextResponse.json({ success: true, message: result.message });
        } else {
            return NextResponse.json({ error: result.message }, { status: 500 });
        }
    } catch (error) {
        console.error("Send OTP error:", error);
        return NextResponse.json({ error: "Failed to send OTP" }, { status: 500 });
    }
}
