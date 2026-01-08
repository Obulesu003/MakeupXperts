import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { 
  verifyAdminAccess, 
  auditLog, 
  paginationMeta,
  validationErrorResponse 
} from "@/lib/admin-utils";
import { createFlashSaleSchema, paginationSchema } from "@/lib/validations/admin";
import { getClientIp } from "@/lib/rate-limit";

// GET /api/admin/flash-sales
export async function GET(request: NextRequest) {
  const auth = await verifyAdminAccess(request, "admin-read");
  if (!auth.success) return auth.response;

  try {
    const { searchParams } = request.nextUrl;
    
    const pagination = paginationSchema.safeParse({
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
    });
    
    const { page, limit } = pagination.success ? pagination.data : { page: 1, limit: 20 };

    const [flashSales, total] = await Promise.all([
      prisma.flashSale.findMany({
        orderBy: [{ isActive: "desc" }, { startTime: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.flashSale.count(),
    ]);

    return NextResponse.json({
      success: true,
      data: flashSales,
      pagination: paginationMeta(page, limit, total),
    });
  } catch (error) {
    console.error("Error fetching flash sales:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// POST /api/admin/flash-sales
export async function POST(request: NextRequest) {
  const auth = await verifyAdminAccess(request, "admin-write");
  if (!auth.success) return auth.response;

  try {
    const body = await request.json();
    
    // Validate request body
    const validation = createFlashSaleSchema.safeParse(body);
    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }
    
    const {
      name,
      description,
      discountType,
      discountValue,
      maxDiscount,
      minTier,
      allowedTiers,
      totalSlots,
      startTime,
      endTime,
      targetServices,
      targetArtists,
    } = validation.data;

    const flashSale = await prisma.flashSale.create({
      data: {
        name,
        description: description || null,
        discountType: discountType || "PERCENTAGE",
        discountValue: discountValue || 10,
        maxDiscount: maxDiscount || null,
        minTier: minTier || "BRONZE",
        allowedTiers: JSON.stringify(allowedTiers || ["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"]),
        totalSlots: totalSlots || 50,
        usedSlots: 0,
        startTime,
        endTime,
        serviceTypes: JSON.stringify(targetServices || []),
        artistIds: JSON.stringify(targetArtists || []),
        isActive: true,
      },
    });

    // Audit log
    auditLog({
      action: "flash_sale_created",
      adminId: auth.adminId,
      targetId: flashSale.id,
      targetType: "flashSale",
      details: { name, discountType, discountValue, totalSlots },
      ip: getClientIp(request),
    });

    return NextResponse.json({
      success: true,
      flashSale,
      message: "Flash sale created successfully",
    });
  } catch (error) {
    console.error("Error creating flash sale:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
