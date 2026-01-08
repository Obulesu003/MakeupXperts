import { redis } from "@/lib/redis";
import { NextResponse } from "next/server";

const IDEMPOTENCY_TTL_SECONDS = 60 * 60 * 24; // 24 hours

interface CachedResponse {
  status: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any;
}

// ... imports

// Add 'processing' state handling
export async function lockIdempotency(key: string): Promise<boolean> {
  if (!key) return false;
  try {
    // SETNX equivalent: set if not exists
    // Value 'PROCESSING' indicates in-flight request
    // Short TTL (e.g. 10s) to prevent deadlocks if server crashes
    const result = await redis.set(`idempotency:${key}`, JSON.stringify({ status: 202, body: { status: "PROCESSING" } }), {
      nx: true,
      ex: 30 // 30 seconds to complete the request
    });
    return result === "OK" || result === 1; 
  } catch (error) {
    console.warn("Idempotency Lock Failed:", error);
    return false; // Fail safe: assume locked? Or open? Safe: assume locked (deny)
  }
}

export async function checkIdempotency(
  key: string,
): Promise<CachedResponse | null> {
  if (!key) return null;
  try {
    const cached = await redis.get(`idempotency:${key}`);
    if (cached) {
      const parsed = (typeof cached === "string" ? JSON.parse(cached) : cached) as CachedResponse;
      
      // If it's still processing, we should probably tell client to wait or conflict
      // But purely for idempotency, returning the 'PROCESSING' status or 409 might be robust
      // For this simple impl, we return what's there. 
      return parsed;
    }
  } catch (error) {
    console.warn("Idempotency Check Failed:", error);
  }
  return null;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function saveIdempotency(key: string, status: number, body: any) {
  if (!key) return;
  try {
    // Overwrite the 'PROCESSING' lock with the actual result
    await redis.set(`idempotency:${key}`, JSON.stringify({ status, body }), {
      ex: IDEMPOTENCY_TTL_SECONDS,
    });
  } catch (error) {
    console.warn("Idempotency Save Failed:", error);
  }
}

export function idempotencyResponse(cached: CachedResponse) {
  return NextResponse.json(cached.body, {
    status: cached.status,
    headers: { "X-Idempotency-Hit": "true" },
  });
}
