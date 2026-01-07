import { POST as sendOtp } from "@/app/api/auth/send-otp/route";
import { POST as verifyOtp } from "@/app/api/auth/verify-otp/route";
import { POST as register } from "@/app/api/auth/register/route";
import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import { prisma } from "@/lib/prisma";

// Mock Redis to force memory fallback
vi.mock("@/lib/redis", () => ({
  redis: null
}));

// Mock NextRequest
const createRequest = (url: string, body: any) => {
    return new Request(url, {
        method: "POST",
        headers: { 
            "Content-Type": "application/json",
            "x-forwarded-for": "127.0.0.1" // Fix IP for rate limiting
        },
        body: JSON.stringify(body)
    });
};

describe("Auth Flow Verification", () => {
    const testPhone = "9876543210";

    it("should rate limit send-otp after 3 attempts", async () => {
        const body = { identifier: testPhone, type: "PHONE" };
        const url = "http://localhost:3000/api/auth/send-otp";

        // Reset rate limit store (memory) if possible?
        // In-memory store is global in the module. Loading it here might reuse it.
        // But since we are running this test once, it should be fresh or we just accept existing state.
        
        // 1
        let res = await sendOtp(createRequest(url, body) as any);
        console.log(`1. Status: ${res.status}`);
        expect(res.status).toBe(200);

        // 2
        res = await sendOtp(createRequest(url, body) as any);
        console.log(`2. Status: ${res.status}`);
        expect(res.status).toBe(200);

        // 3
        res = await sendOtp(createRequest(url, body) as any);
        console.log(`3. Status: ${res.status}`);
        expect(res.status).toBe(200);

        // 4 - Should fail
        res = await sendOtp(createRequest(url, body) as any);
        console.log(`4. Status: ${res.status}`);
        const data = await res.json();
        console.log(`4. Body:`, data);
        expect(res.status).toBe(429);
        expect(data.error).toContain("Too many requests");
    });
    
    it("should validate verify-otp input and rate limit", async () => {
        const body = { identifier: testPhone, type: "PHONE", otp: "123456" }; // Invalid OTP
         const url = "http://localhost:3000/api/auth/verify-otp";

         // We expect to hit rate limit for verify too (5 attempts)
         for(let i=0; i<5; i++) {
             const res = await verifyOtp(createRequest(url, body) as any);
             // It might be 400 (Invalid OTP) or 200 (Success if lucky guess?)
             // We just wanna use up the quota.
         }
         
         // 6th attempt -> 429
         const res = await verifyOtp(createRequest(url, body) as any);
         expect(res.status).toBe(429);
    });

    it("should reject invalid registration data", async () => {
        const body = {
            email: "not-an-email",
            password: "short",
            fullName: "A",
            phone: "12345"
        };
        const url = "http://localhost:3000/api/auth/register";
        
        const res = await register(createRequest(url, body) as any);
        const data = await res.json();
        
        expect(res.status).toBe(400);
        expect(data.code).toBe("VALIDATION_ERROR");
    });
});
