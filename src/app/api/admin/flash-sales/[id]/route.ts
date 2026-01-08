import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyAdminAccess, auditLog, isValidId, invalidIdResponse } from "@/lib/admin-utils";
import { getClientIp } from "@/lib/rate-limit";

// PATCH /api/admin/flash-sales/[id]
export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const auth = await verifyAdminAccess(request, "admin-write");
  if (!auth.success) return auth.response;

  try {
    const { id } = params;
    
    if (!isValidId(id)) {
      return invalidIdResponse("Flash Sale ID");
    }
    
    const body = await request.json();
    
    // Whitelist allowed update fields to prevent mass assignment
    const allowedFields = [
      'name', 'description', 'discountType', 'discountValue', 'maxDiscount',
      'minTier', 'allowedTiers', 'serviceTypes', 'artistIds',
      'totalSlots', 'slotsPerCustomer', 'startTime', 'endTime', 'isActive'
    ];
    
    const updateData: Record<string, any> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        // Handle date/time fields
        if (['startTime', 'endTime'].includes(field) && body[field]) {
          updateData[field] = new Date(body[field]);
        } else {
          updateData[field] = body[field];
        }
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No update fields provided" },
        { status: 400 }
      );
    }

    const flashSale = await prisma.flashSale.update({
      where: { id },
      data: updateData,
    });

    // Audit log
    auditLog({
      action: "flash_sale_updated",
      adminId: auth.adminId,
      targetId: id,
      targetType: "flashSale",
      details: { updatedFields: Object.keys(updateData) },
      ip: getClientIp(request),
    });

    return NextResponse.json({
      success: true,
      flashSale,
      message: "Flash sale updated successfully",
    });
  } catch (error: any) {
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Flash sale not found" }, { status: 404 });
    }
    console.error("Error updating flash sale:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// DELETE /api/admin/flash-sales/[id]
export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string }> },
) {
  const params = await props.params;
  const auth = await verifyAdminAccess(request, "admin-delete");
  if (!auth.success) return auth.response;

  try {
    const { id } = params;
    
    if (!isValidId(id)) {
      return invalidIdResponse("Flash Sale ID");
    }

    // Check if flash sale has bookings
    const flashSale = await prisma.flashSale.findUnique({
      where: { id },
      include: {
        _count: { select: { flashSaleBookings: true } },
      },
    });

    if (!flashSale) {
      return NextResponse.json(
        { error: "Flash sale not found" },
        { status: 404 },
      );
    }

    if (flashSale._count.flashSaleBookings > 0) {
      // Soft delete - just deactivate
      await prisma.flashSale.update({
        where: { id },
        data: { isActive: false },
      });

      auditLog({
        action: "flash_sale_updated",
        adminId: auth.adminId,
        targetId: id,
        targetType: "flashSale",
        details: { action: "deactivated", reason: "has_existing_bookings" },
        ip: getClientIp(request),
      });

      return NextResponse.json({
        success: true,
        message: "Flash sale deactivated (has existing bookings)",
      });
    }

    // Hard delete if no bookings
    await prisma.flashSale.delete({
      where: { id },
    });

    auditLog({
      action: "flash_sale_deleted",
      adminId: auth.adminId,
      targetId: id,
      targetType: "flashSale",
      details: { name: flashSale.name },
      ip: getClientIp(request),
    });

    return NextResponse.json({
      success: true,
      message: "Flash sale deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting flash sale:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
