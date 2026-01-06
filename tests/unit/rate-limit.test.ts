import { describe, it, expect } from 'vitest';
import { rateLimit } from '@/lib/rate-limit';

describe('Rate Limiter', () => {
    // Note: Since rateLimit uses in-memory Map, we need to handle state or mock it.
    // Ideally rateLimit should expose a reset or be instance based.
    // Looking at rate-limit.ts (I recall it used a global Map or closure), let's simply test limits.
    // If it is global, tests might affect each other.
    
    it('should allow initial requests', async () => {
        const ip = '127.0.0.1';
        const res = await rateLimit(ip, 'test-limit');
        expect(res.allowed).toBe(true);
    });

    it('should block after exceeding limit', async () => {
        const ip = '127.0.0.2'; // Use different IP
        // Exhaust limit (default is likely 5 or 10)
        for(let i=0; i<20; i++) {
           await rateLimit(ip, 'test-limit');
        }
        
        const last = await rateLimit(ip, 'test-limit');
        expect(last.allowed).toBe(false);
        expect(last.retryAfter).toBeGreaterThan(0);
    });
});
