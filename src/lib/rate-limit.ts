import { NextResponse } from 'next/server';

interface RateLimitStore {
  [key: string]: { count: number; lastReset: number };
}

const rateLimitStore: RateLimitStore = {};
const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 10; // 10 requests per minute

export function rateLimit(ip: string) {
  const currentTime = Date.now();
  
  if (!rateLimitStore[ip]) {
    rateLimitStore[ip] = { count: 1, lastReset: currentTime };
    return true;
  }

  const record = rateLimitStore[ip];

  if (currentTime - record.lastReset > WINDOW_MS) {
    // Reset window
    record.count = 1;
    record.lastReset = currentTime;
    return true;
  }

  if (record.count >= MAX_REQUESTS) {
    return false;
  }

  record.count++;
  return true;
}
