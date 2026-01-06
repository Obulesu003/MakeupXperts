import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import { rateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";

const handler = NextAuth(authOptions);

export { handler as GET };

export async function POST(req: NextRequest, ctx: any) {
  const ip = getClientIp(req);
  const { allowed, retryAfter } = await rateLimit(ip, "login");
  
  if (!allowed) {
    return rateLimitResponse(retryAfter);
  }
  
  return handler(req, ctx);
}
