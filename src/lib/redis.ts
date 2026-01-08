import { Redis as UpstashRedis } from "@upstash/redis";
import Redis from "ioredis";

// Extend global scope to prevent multiple connections in serverless/dev (for ioredis)
declare global {
  // eslint-disable-next-line no-var
  var redisGlobal: Redis | undefined;
  var redisInitialized: boolean | undefined;
}

const useUpstash = !!process.env.UPSTASH_REDIS_REST_URL;

// Flag to check if we're in build/SSG context (no Redis available)
const isBuildTime = process.env.NODE_ENV === 'production' && !process.env.VERCEL_ENV;

let redisInstance: UpstashRedis | Redis | null = null;

/**
 * Lazy initialization of Redis connection
 * This prevents connection attempts during static page generation
 */
function getRedisClient(): UpstashRedis | Redis | null {
  // Skip Redis during build time to prevent ETIMEDOUT errors
  if (isBuildTime) {
    return null;
  }

  if (redisInstance) {
    return redisInstance;
  }

  if (useUpstash) {
    // Upstash (HTTP-based, stateless)
    redisInstance = new UpstashRedis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    });
  } else if (process.env.REDIS_URL) {
    // Azure Redis / Standard Redis (TCP-based, stateful)
    const connectionString = process.env.REDIS_URL;
    
    if (!global.redisGlobal && !global.redisInitialized) {
      global.redisInitialized = true;
      global.redisGlobal = new Redis(connectionString, {
        connectTimeout: 5000,
        maxRetriesPerRequest: 1,
        retryStrategy: (times) => {
          if (times > 2) return null; // Stop retrying after 2 attempts
          return Math.min(times * 500, 2000);
        },
        lazyConnect: true, // Don't connect until first command
      });
      
      // Handle connection errors gracefully
      global.redisGlobal.on('error', (err) => {
        console.warn('Redis connection error (non-fatal):', err.message);
      });
    }
    redisInstance = global.redisGlobal || null;
  }

  return redisInstance;
}

// Create a proxy that lazily initializes Redis
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const redis: any = new Proxy({} as any, {
  get(_target, prop) {
    const client = getRedisClient();
    if (!client) {
      // Return no-op functions when Redis is unavailable
      return async () => null;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return (client as any)[prop]?.bind(client);
  },
});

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
