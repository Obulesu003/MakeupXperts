import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminAccess, auditLog, getClientIp } from "@/lib/admin-utils";
import { z } from "zod";

// Validation Schema
const DiscountSchema = z.object({
  code: z.string().min(3, "Code must be at least 3 chars"),
  description: z.string().optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.number().min(0),
  minOrder: z.number().min(0).optional().nullable(),
  maxUses: z.number().int().min(1).optional().nullable(),
  validUntil: z.string().or(z.date()).optional().nullable(),
  isActive: z.boolean().default(true),
});

// GET: List Promo Codes & Customer Discounts with Analytics
export async function GET(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-read");
  if (!auth.success) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.max(1, Math.min(100, Number(searchParams.get("limit")) || 20));
    const skip = (page - 1) * limit;

    if (type === "personal") {
      const discounts = await prisma.customerDiscount.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } },
      });
      // Personal discounts usually don't have aggregated revenue views in this list context yet
      return NextResponse.json({ data: discounts }); 
    }

    // Default: Public Promo Codes
    // 1. Fetch Paginated Promos
    const [total, promos] = await prisma.$transaction([
      prisma.promoCode.count(),
      prisma.promoCode.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
    ]);

    const promoIds = promos.map(p => p.id);

    // 2. Batch Aggregate Revenue (Optimize N+1)
    // Using simple groupBy on Bookings
    const revenueAgg = await prisma.booking.groupBy({
      by: ["promoCodeId"],
      where: {
        promoCodeId: { in: promoIds },
        paymentStatus: "PAID",
      },
      _sum: { amount: true },
    });

    const revenueMap: Record<string, number> = {};
    revenueAgg.forEach((agg) => {
      if (agg.promoCodeId) {
        revenueMap[agg.promoCodeId] = Number(agg._sum.amount || 0);
      }
    });

    // 3. Transform
    const data = promos.map((promo) => ({
      id: promo.id,
      code: promo.code,
      discount: `${promo.discountValue}${promo.discountType === "PERCENTAGE" ? "%" : " OFF"}`,
      usage: `${promo.usedCount}/${promo.maxUses || "∞"}`,
      revenue: revenueMap[promo.id] || 0,
      status: promo.isActive ? "ACTIVE" : "INACTIVE",
      expiry: promo.validUntil ? new Date(promo.validUntil).toLocaleDateString() : "No Expiry",
    }));

    return NextResponse.json({
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }
    });

  } catch (error) {
    console.error("Error listing discounts:", error);
    return NextResponse.json(
      { error: "Failed to list discounts" },
      { status: 500 }
    );
  }
}

// POST: Create Discount
export async function POST(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-write");
  if (!auth.success) return auth.response;

  try {
    const body = await req.json();

    const validation = DiscountSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: validation.error.flatten() }, { status: 400 });
    }

    const data = validation.data;

    // Create Public Promo Code
    const promo = await prisma.promoCode.create({
      data: {
        code: data.code.toUpperCase(),
        description: data.description,
        discountType: data.discountType,
        discountValue: data.discountValue,
        minOrder: data.minOrder,
        maxUses: data.maxUses,
        validUntil: data.validUntil ? new Date(data.validUntil) : null,
        isActive: data.isActive,
      },
    });

    auditLog({
      action: "promo_created",
      adminId: auth.adminId,
      targetId: promo.id,
      targetType: "promo",
      ip: getClientIp(req),
    });

    return NextResponse.json(promo, { status: 201 });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json({ error: "Code already exists" }, { status: 400 });
    }
    console.error("Error creating discount:", error);
    return NextResponse.json(
      { error: "Failed to create discount" },
      { status: 500 }
    );
  }
}
