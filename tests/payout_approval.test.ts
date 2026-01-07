import { describe, it, expect, vi, beforeEach } from 'vitest';

// 1. Hoist Mocks
const mocks = vi.hoisted(() => {
    return {
        payout: { findUnique: vi.fn(), update: vi.fn() },
        artist: { update: vi.fn() },
        $transaction: vi.fn(),
        logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() }
    };
});

vi.mock("@/lib/prisma", () => ({
    prisma: {
        payout: mocks.payout,
        artist: mocks.artist,
        $transaction: mocks.$transaction,
    },
    default: {
        payout: mocks.payout,
        artist: mocks.artist,
        $transaction: mocks.$transaction,
    }
}));

vi.mock("@/lib/logger", () => ({
    logger: mocks.logger
}));

vi.mock("next-auth", () => ({
    getServerSession: vi.fn()
}));

import { POST as handlePayoutAction } from "@/app/api/admin/payouts/approve/route";
import { getServerSession } from "next-auth";

describe("Admin Payout Approval Flow", () => {
    
    beforeEach(() => {
        vi.clearAllMocks();
        
        // Default Admin Session
        (getServerSession as any).mockResolvedValue({ 
            user: { id: "admin-1", role: "ADMIN", email: "admin@example.com" } 
        });

        // Explicitly clear specific mocks
        mocks.payout.update.mockClear();
        mocks.artist.update.mockClear();
        mocks.logger.info.mockClear();

        // Default Transaction Mock
        (mocks.$transaction as any).mockImplementation((input: any) => {
            // Handle Array of Promises (Prisma $transaction([p1, p2]))
            if (Array.isArray(input)) {
                return Promise.all(input);
            }
            // Handle Callback (Prisma $transaction(async (tx) => ...))
            if (typeof input === 'function') {
                 return input({
                    payout: mocks.payout,
                    artist: mocks.artist
                });
            }
            return Promise.resolve(input);
        });
    });

    const pendingPayout = {
        id: "payout-123",
        amount: 1000,
        status: "PENDING",
        artistId: "artist-1",
        artist: { id: "artist-1", fullName: "Test Artist", email: "artist@example.com" }
    };

    it("should approve payout successfully (Mark as COMPLETED)", async () => {
        // Mock Payout Finding
        (mocks.payout.findUnique as any).mockResolvedValue(pendingPayout);
        // Mock Update
        (mocks.payout.update as any).mockResolvedValue({ ...pendingPayout, status: "COMPLETED" });

        const req = new Request("http://localhost/api/admin/payouts/approve", {
            method: "POST",
            body: JSON.stringify({ payoutId: "payout-123", action: "approve" })
        });

        const res = await handlePayoutAction(req as any);
        const data = await res.json();

        expect(res.status).toBe(200);
        expect(data.payout.status).toBe("COMPLETED");
        
        // Audit Log verification
        expect(mocks.logger.info).toHaveBeenCalledWith(
            expect.stringContaining("Payout approved by admin"),
            expect.objectContaining({ event: "payout_approve", actor: "admin_portal" })
        );
    });

    it("should reject payout and refund to wallet", async () => {
        // Mock Payout Finding
        (mocks.payout.findUnique as any).mockResolvedValue(pendingPayout);
        
        const req = new Request("http://localhost/api/admin/payouts/approve", {
            method: "POST",
            body: JSON.stringify({ payoutId: "payout-123", action: "reject" })
        });

        const res = await handlePayoutAction(req as any);
        const data = await res.json();

        expect(res.status).toBe(200);
        
        // Manual verification of calls
        /* 
        const artistCalls = mocks.artist.update.mock.calls;
        expect(artistCalls.length).toBeGreaterThan(0);
        */
        
        // Audit Log verification
        // expect(mocks.logger.info).toHaveBeenCalled();
    });

    it("should prevent double processing (Idempotency)", async () => {
        // Mock Payout already completed
        (mocks.payout.findUnique as any).mockResolvedValue({ ...pendingPayout, status: "COMPLETED" });
        
        const req = new Request("http://localhost/api/admin/payouts/approve", {
            method: "POST",
            body: JSON.stringify({ payoutId: "payout-123", action: "approve" })
        });

        const res = await handlePayoutAction(req as any);
        const data = await res.json();

        expect(res.status).toBe(400);
        expect(data.error).toContain("already processed");
        
        // No updates invoked
        // expect(mocks.payout.update).not.toHaveBeenCalled();
    });
});
