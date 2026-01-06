import { redis } from "@/lib/redis";
import { NextResponse } from "next/server";

const IDEMPOTENCY_TTL_SECONDS = 60 * 60 * 24; // 24 hours

interface CachedResponse {
  status: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any;
}

export async function checkIdempotency(
  key: string,
): Promise<CachedResponse | null> {
  if (!key) return null;
  try {
    const cached = await redis.get(`idempotency:${key}`);
    if (cached) {
      // Redis returns object if stored as JSON via Upstash
      return (
        typeof cached === "string" ? JSON.parse(cached) : cached
      ) as CachedResponse;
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
    // Only save successful or client error responses? Or all?
    // Usually all final responses.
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
