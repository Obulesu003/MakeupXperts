import { NextResponse } from "next/server";

interface RateLimitStore {
  [key: string]: { count: number; lastReset: number };
}

const rateLimitStore: RateLimitStore = {};

// Default: 10 requests per minute
const DEFAULT_WINDOW_MS = 60 * 1000;
const DEFAULT_MAX_REQUESTS = 10;

// Endpoint-specific limits
const ENDPOINT_LIMITS: Record<
  string,
  { windowMs: number; maxRequests: number }
> = {
  otp: { windowMs: 60 * 1000, maxRequests: 3 }, // 3 OTPs per minute
  login: { windowMs: 60 * 1000, maxRequests: 5 }, // 5 login attempts per minute
  register: { windowMs: 60 * 1000, maxRequests: 3 }, // 3 registrations per minute
  upload: { windowMs: 60 * 1000, maxRequests: 10 }, // 10 uploads per minute
  "sas-token": { windowMs: 60 * 1000, maxRequests: 20 }, // 20 SAS tokens per minute
  review: { windowMs: 60 * 60 * 1000, maxRequests: 10 }, // 10 reviews per hour
  "create-order": { windowMs: 60 * 1000, maxRequests: 5 }, // 5 orders per minute
  refund: { windowMs: 60 * 60 * 1000, maxRequests: 3 }, // 3 refunds per hour
  payout: { windowMs: 60 * 60 * 1000, maxRequests: 3 }, // 3 payouts per hour
  "user-update": { windowMs: 60 * 1000, maxRequests: 10 }, // 10 updates per minute
  // Admin endpoints
  "admin-read": { windowMs: 60 * 1000, maxRequests: 100 }, // 100 reads per minute
  "admin-write": { windowMs: 60 * 1000, maxRequests: 30 }, // 30 writes per minute
  "admin-delete": { windowMs: 60 * 1000, maxRequests: 10 }, // 10 deletes per minute
  "admin-bulk": { windowMs: 60 * 1000, maxRequests: 5 }, // 5 bulk operations per minute
  // Artist endpoints
  "artist-read": { windowMs: 60 * 1000, maxRequests: 60 }, // 60 reads per minute
  "artist-write": { windowMs: 60 * 1000, maxRequests: 20 }, // 20 writes per minute
  "artist-delete": { windowMs: 60 * 1000, maxRequests: 5 }, // 5 deletes per minute
  "artist-payout": { windowMs: 60 * 60 * 1000, maxRequests: 3 }, // 3 payouts per hour
  "artist-sensitive": { windowMs: 60 * 1000, maxRequests: 10 }, // 10 sensitive ops per minute
};

// Helper to get client IP from request
export function getClientIp(request: Request): string {
  // SECURITY: Prefer X-Real-IP (Vercel/Platform standard) to prevent spoofing via X-Forwarded-For injection
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  const forwarded = request.headers.get("x-forwarded-for");
  // If parsing forwarded, allow it but be aware of spoofing risk if not behind a trusted proxy.
  // In Vercel, X-Real-IP is reliable. If that fails, we take the first forwarded IP.
  return forwarded ? forwarded.split(",")[0].trim() : "unknown";
}

// Helper to create rate limit error response
export function rateLimitResponse(retryAfter: number = 60) {
  return NextResponse.json(
    { error: "Too many requests. Please try again later." },
    {
      status: 429,
      headers: { "Retry-After": retryAfter.toString() },
    },
  );
}

// Memory Store for fallback
const memoryStore: RateLimitStore = {};

export async function rateLimit(ip: string, endpoint?: string) {
  const limits =
    endpoint && ENDPOINT_LIMITS[endpoint]
      ? ENDPOINT_LIMITS[endpoint]
      : { windowMs: DEFAULT_WINDOW_MS, maxRequests: DEFAULT_MAX_REQUESTS };

  const key = `rate_limit:${endpoint ? `${ip}:${endpoint}` : ip}`;

  // Try Redis
  try {
    const { redis } = await import("@/lib/redis");
    if (redis) {
      const requests = await redis.incr(key);
      if (requests === 1) {
        await redis.expire(key, Math.ceil(limits.windowMs / 1000));
      }

      if (requests > limits.maxRequests) {
        const ttl = await redis.ttl(key);
        return { allowed: false, remaining: 0, retryAfter: ttl };
      }

      return { allowed: true, remaining: limits.maxRequests - requests };
    }
  } catch (error) {
    console.warn("Redis Rate Limit Failed, falling back to memory:", error);
  }

  // Memory Fallback
  const currentTime = Date.now();
  // Strip prefix for memory key logic or keep it simple
  const memKey = key;

  if (!memoryStore[memKey]) {
    memoryStore[memKey] = { count: 1, lastReset: currentTime };
    return { allowed: true, remaining: limits.maxRequests - 1 };
  }

  const record = memoryStore[memKey];

  if (currentTime - record.lastReset > limits.windowMs) {
    // Reset window
    record.count = 1;
    record.lastReset = currentTime;
    return { allowed: true, remaining: limits.maxRequests - 1 };
  }

  if (record.count >= limits.maxRequests) {
    const retryAfter = Math.ceil(
      (limits.windowMs - (currentTime - record.lastReset)) / 1000,
    );
    return { allowed: false, remaining: 0, retryAfter };
  }

  record.count++;
  return { allowed: true, remaining: limits.maxRequests - record.count };
}
