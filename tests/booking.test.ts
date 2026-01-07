import { describe, it, expect, vi, beforeEach } from 'vitest';

// 1. Hoist Mocks
const mocks = vi.hoisted(() => {
    return {
        artist: { findUnique: vi.fn() },
        booking: { create: vi.fn(), count: vi.fn(), findMany: vi.fn(), findFirst: vi.fn() },
        availability: { findFirst: vi.fn() },
        flashSale: { findFirst: vi.fn(), fields: { totalSlots: "totalSlots" } },
        seasonalCampaign: { findFirst: vi.fn() },
        user: { findUnique: vi.fn() },
        promoCode: { update: vi.fn() },
        campaignUsage: { create: vi.fn() },
        flashSaleBooking: { create: vi.fn() },
        $transaction: vi.fn()
    };
});

vi.mock("@/lib/prisma", () => {
    return {
        prisma: mocks,
        default: mocks
    };
});

vi.mock("next-auth", () => ({
    getServerSession: vi.fn()
}));

vi.mock("@/lib/rate-limit", () => ({
    rateLimit: vi.fn().mockResolvedValue({ allowed: true }),
    getClientIp: vi.fn().mockReturnValue("127.0.0.1"),
    rateLimitResponse: vi.fn()
}));

vi.mock("@/lib/notifications", () => ({ createNotification: vi.fn() }));
vi.mock("@/lib/promoCodes", () => ({ validatePromoCode: vi.fn() }));

// Import AFTER mocking
import { POST as createBooking } from "@/app/api/bookings/route";
import { getServerSession } from "next-auth";

describe("Booking Flow Verification", () => {
    
    beforeEach(() => {
        vi.clearAllMocks();
        
        // Setup default successful session
        (getServerSession as any).mockResolvedValue({ user: { id: "user-123", role: "CUSTOMER" } });
        
        // Setup default successful prisma calls
        (mocks.artist.findUnique as any).mockResolvedValue({ id: "artist-123", status: "APPROVED" });
        
        // Transaction implementation
        (mocks.$transaction as any).mockImplementation((cb: any) => cb(mocks));
        
        // Setup default successful transaction calls
        (mocks.booking.findFirst as any).mockResolvedValue(null); // No conflict
        (mocks.availability.findFirst as any).mockResolvedValue(null); // Not blocked
        (mocks.booking.create as any).mockResolvedValue({ id: "booking-new", amount: 5000, status: "PENDING" });
    });

    const validPayload = {
        artistId: "artist-123",
        serviceType: "BRIDAL",
        eventDate: "2025-12-25T10:00:00.000Z",
        eventAddress: "Venue",
        amount: 5000,
        notes: "Test"
    };

    it("should create booking successfully", async () => {
        const req = new Request("http://localhost/api/bookings", {
            method: "POST",
            body: JSON.stringify(validPayload)
        });

        const res = await createBooking(req as any);
        const data = await res.json();
        
        if (res.status !== 201) console.log("Create Fail:", data);

        expect(res.status).toBe(201);
        expect(data.id).toBe("booking-new");
    });

    it("should reject double booking (Slot Taken)", async () => {
        // Mock conflict finding
        (mocks.booking.findFirst as any).mockResolvedValue({ id: "existing-1" });

        const req = new Request("http://localhost/api/bookings", {
            method: "POST",
            body: JSON.stringify(validPayload)
        });

        const res = await createBooking(req as any);
        const data = await res.json();

        expect(res.status).toBe(500); 
        expect(data.error).toContain("Slot taken");
    });

    it("should reject if blocked by artist", async () => {
        // Mock blocked finding
        (mocks.availability.findFirst as any).mockResolvedValue({ isBooked: true });

        const req = new Request("http://localhost/api/bookings", {
            method: "POST",
            body: JSON.stringify(validPayload)
        });

        const res = await createBooking(req as any);
        const data = await res.json();

        expect(res.status).toBe(500);
        expect(data.error).toContain("Slot taken or blocked");
    });
});
