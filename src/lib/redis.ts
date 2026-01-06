import { Redis as UpstashRedis } from "@upstash/redis";
import Redis from "ioredis";

// Extend global scope to prevent multiple connections in serverless/dev (for ioredis)
declare global {
  var redisGlobal: Redis | undefined;
}

const useUpstash = !!process.env.UPSTASH_REDIS_REST_URL;

let redisInstance: UpstashRedis | Redis;

if (useUpstash) {
  // Upstash (HTTP-based, stateless)
  redisInstance = new UpstashRedis({
    url: process.env.UPSTASH_REDIS_REST_URL!,
    token: process.env.UPSTASH_REDIS_REST_TOKEN!,
  });
} else {
  // Azure Redis / Standard Redis (TCP-based, stateful)
  // Usage: Set REDIS_URL=rediss://:password@host:6380 (for Azure/SSL)
  const connectionString = process.env.REDIS_URL || "redis://localhost:6379";
  
  if (!global.redisGlobal) {
     global.redisGlobal = new Redis(connectionString);
  }
  redisInstance = global.redisGlobal;
}

// Export as any to avoid type complexity between different client libraries
// Both support get, set, incr, expire with compatible signatures for our usage
export const redis = redisInstance as any;

/**
 * Rate Limit Helper
 * Works with both Upstash and standard Redis
 * @param key Unique key for the user/IP
 * @param limit Max requests allowed
 * @param windowSeconds Time window in seconds
 */
export async function rateLimit(key: string, limit: number, windowSeconds: number) {
  try {
    const requests = await redis.incr(key);
    
    if (requests === 1) {
      await redis.expire(key, windowSeconds);
    }

    const remaining = Math.max(0, limit - requests);
    
    return {
      success: requests <= limit,
      remaining,
      limit,
    };
  } catch (error) {
    console.error('Redis Rate Limit Error:', error);
    // Fail open (allow request) if Redis is down
    return { success: true, remaining: 1, limit };
  }
}
