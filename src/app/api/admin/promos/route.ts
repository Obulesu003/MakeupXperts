import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { 
  verifyAdminAccess, 
  auditLog, 
  paginationMeta,
  validationErrorResponse 
} from "@/lib/admin-utils";
import { createPromoSchema, updatePromoSchema, paginationSchema } from "@/lib/validations/admin";
import { getClientIp } from "@/lib/rate-limit";

// GET - Fetch all promo codes with pagination
export async function GET(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-read");
  if (!auth.success) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    
    const pagination = paginationSchema.safeParse({
      page: searchParams.get("page"),
      limit: searchParams.get("limit"),
    });
    
    const { page, limit } = pagination.success ? pagination.data : { page: 1, limit: 20 };

    const [promos, total] = await Promise.all([
      prisma.promoCode.findMany({
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.promoCode.count(),
    ]);
    
    return NextResponse.json({
      data: promos,
      pagination: paginationMeta(page, limit, total),
    });
  } catch (error) {
    console.error("Error fetching promos:", error);
    return NextResponse.json(
      { error: "Failed to fetch promo codes" },
      { status: 500 },
    );
  }
}

// POST - Create new promo code
export async function POST(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-write");
  if (!auth.success) return auth.response;

  try {
    const body = await req.json();
    
    // Validate request body
    const validation = createPromoSchema.safeParse(body);
    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }
    
    const {
      code,
      description,
      discountType,
      discountValue,
      minOrder,
      maxUses,
      validUntil,
      applicableServices,
      targetUserId,
    } = validation.data;

    const promo = await prisma.promoCode.create({
      data: {
        code: code.toUpperCase(),
        description,
        discountType,
        discountValue,
        minOrder,
        maxUses,
        validUntil: validUntil || null,
        applicableServices: applicableServices || null,
        targetUserId: targetUserId || null,
      },
    });

    // Audit log
    auditLog({
      action: "promo_created",
      adminId: auth.adminId,
      targetId: promo.id,
      targetType: "promo",
      details: { code, discountType, discountValue },
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, promo });
  } catch (error: any) {
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Promo code already exists" },
        { status: 400 },
      );
    }
    console.error("Error creating promo:", error);
    return NextResponse.json(
      { error: "Failed to create promo code" },
      { status: 500 },
    );
  }
}

// PATCH - Toggle active status
export async function PATCH(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-write");
  if (!auth.success) return auth.response;

  try {
    const body = await req.json();
    
    // Validate request
    const validation = updatePromoSchema.safeParse(body);
    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }
    
    const { id, isActive } = validation.data;

    const promo = await prisma.promoCode.update({
      where: { id },
      data: { isActive },
    });

    // Audit log
    auditLog({
      action: "promo_updated",
      adminId: auth.adminId,
      targetId: id,
      targetType: "promo",
      details: { isActive },
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true, promo });
  } catch (error: any) {
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Promo not found" }, { status: 404 });
    }
    console.error("Error updating promo:", error);
    return NextResponse.json(
      { error: "Failed to update promo code" },
      { status: 500 },
    );
  }
}

// DELETE - Remove promo code
export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-delete");
  if (!auth.success) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    // Get promo info for audit log
    const promo = await prisma.promoCode.findUnique({
      where: { id },
      select: { code: true },
    });

    if (!promo) {
      return NextResponse.json({ error: "Promo not found" }, { status: 404 });
    }

    await prisma.promoCode.delete({ where: { id } });

    // Audit log
    auditLog({
      action: "promo_deleted",
      adminId: auth.adminId,
      targetId: id,
      targetType: "promo",
      details: { code: promo.code },
      ip: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting promo:", error);
    return NextResponse.json(
      { error: "Failed to delete promo code" },
      { status: 500 },
    );
  }
}
