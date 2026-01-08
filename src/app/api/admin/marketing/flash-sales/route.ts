import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminAccess, auditLog, getClientIp } from "@/lib/admin-utils";
import { sendFlashSaleEmail } from "@/lib/emailNotifications";
import { z } from "zod";

// Validation Schemas
const FlashSaleSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.number().min(0),
  maxDiscount: z.number().optional().nullable(),
  minTier: z.string().default("BRONZE"),
  totalSlots: z.number().int().min(1),
  startTime: z.string().or(z.date()),
  endTime: z.string().or(z.date()),
  isActive: z.boolean().default(true),
  validUntil: z.string().or(z.date()).optional().nullable(), // Added validUntil field
  action: z.literal("notify").optional(),
})
.refine((data) => !data.validUntil || new Date(data.validUntil) > new Date(), {
  message: "Validity date must be in the future",
  path: ["validUntil"],
})
.refine((data) => new Date(data.endTime) > new Date(data.startTime), {
  message: "End time must be after start time",
  path: ["endTime"],
});

const NotifySchema = z.object({
  action: z.literal("notify"),
  flashSaleId: z.string().min(1),
});

// GET: List Flash Sales with Analytics
export async function GET(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-read");
  if (!auth.success) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.max(1, Math.min(100, Number(searchParams.get("limit")) || 20));
    const skip = (page - 1) * limit;

    // 1. Fetch Paginated Flash Sales
    const [total, flashSales] = await prisma.$transaction([
      prisma.flashSale.count(),
      prisma.flashSale.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { flashSaleBookings: true } // Slots usage count
          }
        },
      }),
    ]);

    const flashSaleIds = flashSales.map(f => f.id);

    // 2. Batch Fetch Bookings for Revenue Calculation
    // FlashSale -> FlashSaleBooking -> Booking (via bookingId manual link)
    const flashSaleBookings = await prisma.flashSaleBooking.findMany({
      where: { flashSaleId: { in: flashSaleIds }, bookingId: { not: null } },
      select: { flashSaleId: true, bookingId: true }
    });

    const bookingIds = flashSaleBookings.map(fb => fb.bookingId).filter((id): id is string => !!id);

    // Fetch actual booking amounts
    const bookings = await prisma.booking.findMany({
      where: { id: { in: bookingIds }, paymentStatus: "PAID" },
      select: { id: true, amount: true }
    });

    // 3. Map Revenue
    const bookingRevenueMap: Record<string, number> = {};
    bookings.forEach(b => {
      bookingRevenueMap[b.id] = Number(b.amount);
    });

    const flashSaleRevenueMap: Record<string, number> = {};
    flashSaleBookings.forEach(fb => {
      if (fb.bookingId && bookingRevenueMap[fb.bookingId]) {
        flashSaleRevenueMap[fb.flashSaleId] = (flashSaleRevenueMap[fb.flashSaleId] || 0) + bookingRevenueMap[fb.bookingId];
      }
    });

    // 4. Transform Data
    const data = flashSales.map((sale) => {
      const slotsTaken = sale._count.flashSaleBookings;
      return {
        id: sale.id,
        name: sale.name,
        discount: `${sale.discountValue}${sale.discountType === "PERCENTAGE" ? "%" : " OFF"}`,
        status: sale.isActive && new Date() < sale.endTime ? "ACTIVE" : "ENDED",
        progress: Math.round((slotsTaken / sale.totalSlots) * 100),
        slotsValues: `${slotsTaken}/${sale.totalSlots}`,
        revenue: flashSaleRevenueMap[sale.id] || 0,
        start: sale.startTime,
        end: sale.endTime,
      };
    });

    return NextResponse.json({
       data,
       pagination: {
         page,
         limit,
         total,
         totalPages: Math.ceil(total / limit)
       }
    });

  } catch (error) {
    console.error("Error listing flash sales:", error);
    return NextResponse.json(
      { error: "Failed to list flash sales" },
      { status: 500 }
    );
  }
}

// POST: Create Flash Sale or Notify
export async function POST(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-write");
  if (!auth.success) return auth.response;

  try {
    const body = await req.json();

    // Check Action
    if (body.action === "notify") {
      const validation = NotifySchema.safeParse(body);
      if (!validation.success) return NextResponse.json({ error: validation.error.flatten() }, { status: 400 });

      const { flashSaleId } = validation.data;
      const sale = await prisma.flashSale.findUnique({ where: { id: flashSaleId } });
      if (!sale) return NextResponse.json({ error: "Sale not found" }, { status: 404 });

      // Notify batch
      const users = await prisma.user.findMany({
        where: { role: "CUSTOMER", customerStatus: "ACTIVE" },
        take: 500,
        select: { email: true, name: true },
      });

      users.forEach((u) => {
        sendFlashSaleEmail(
          u.email,
          u.name || "Customer",
          sale.name,
          `${sale.discountValue}${sale.discountType === "PERCENTAGE" ? "%" : " OFF"}`,
          new Date(sale.endTime).toLocaleTimeString()
        ).catch(console.error);
      });

      return NextResponse.json({ success: true, message: `Notifying ${users.length} users` });
    }

    // Default: Create
    const validation = FlashSaleSchema.safeParse(body);
    if (!validation.success) return NextResponse.json({ error: validation.error.flatten() }, { status: 400 });
    
    const data = validation.data;

    const sale = await prisma.flashSale.create({
      data: {
        name: data.name,
        description: data.description,
        discountType: data.discountType,
        discountValue: data.discountValue,
        maxDiscount: data.maxDiscount,
        minTier: data.minTier,
        totalSlots: data.totalSlots,
        startTime: new Date(data.startTime),
        endTime: new Date(data.endTime),
        isActive: data.isActive,
      },
    });

    auditLog({
      action: "flash_sale_created",
      adminId: auth.adminId,
      targetId: sale.id,
      targetType: "flashSale",
      ip: getClientIp(req),
    });

    return NextResponse.json(sale, { status: 201 });
  } catch (error) {
    console.error("Error creating flash sale:", error);
    return NextResponse.json(
      { error: "Failed to create flash sale" },
      { status: 500 }
    );
  }
}
