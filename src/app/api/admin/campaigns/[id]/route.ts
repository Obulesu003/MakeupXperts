import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyAdminAccess, auditLog, isValidId, invalidIdResponse } from "@/lib/admin-utils";
import { updateCampaignSchema } from "@/lib/validations/admin";
import { getClientIp } from "@/lib/rate-limit";

// PATCH /api/admin/campaigns/[id]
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
      return invalidIdResponse("Campaign ID");
    }
    
    const body = await request.json();
    
    // Validate update fields
    const validation = updateCampaignSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Validation failed", details: validation.error.errors },
        { status: 422 }
      );
    }
    
    // Build update data from validated fields
    const updateData: Record<string, any> = {};
    const validatedData = validation.data;
    
    for (const [key, value] of Object.entries(validatedData)) {
      if (value !== undefined) {
        updateData[key] = value;
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No update fields provided" },
        { status: 400 }
      );
    }

    const campaign = await prisma.seasonalCampaign.update({
      where: { id },
      data: updateData,
    });

    // Audit log
    auditLog({
      action: "campaign_updated",
      adminId: auth.adminId,
      targetId: id,
      targetType: "campaign",
      details: { updatedFields: Object.keys(updateData) },
      ip: getClientIp(request),
    });

    return NextResponse.json({
      success: true,
      campaign,
      message: "Campaign updated successfully",
    });
  } catch (error: any) {
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }
    console.error("Error updating campaign:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// DELETE /api/admin/campaigns/[id]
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
      return invalidIdResponse("Campaign ID");
    }

    // Check if campaign has usage
    const campaign = await prisma.seasonalCampaign.findUnique({
      where: { id },
      include: {
        _count: { select: { campaignUsage: true } },
      },
    });

    if (!campaign) {
      return NextResponse.json(
        { error: "Campaign not found" },
        { status: 404 },
      );
    }

    if (campaign._count.campaignUsage > 0) {
      // Soft delete - just deactivate
      await prisma.seasonalCampaign.update({
        where: { id },
        data: { isActive: false },
      });

      auditLog({
        action: "campaign_updated",
        adminId: auth.adminId,
        targetId: id,
        targetType: "campaign",
        details: { action: "deactivated", reason: "has_existing_usage" },
        ip: getClientIp(request),
      });

      return NextResponse.json({
        success: true,
        message: "Campaign deactivated (has existing usage)",
      });
    }

    // Hard delete if no usage
    await prisma.seasonalCampaign.delete({
      where: { id },
    });

    auditLog({
      action: "campaign_deleted",
      adminId: auth.adminId,
      targetId: id,
      targetType: "campaign",
      details: { name: campaign.name },
      ip: getClientIp(request),
    });

    return NextResponse.json({
      success: true,
      message: "Campaign deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting campaign:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
