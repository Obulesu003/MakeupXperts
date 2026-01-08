import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { 
  verifyAdminAccess, 
  auditLog, 
  paginationMeta,
  validationErrorResponse 
} from "@/lib/admin-utils";
import { createCampaignSchema, paginationSchema } from "@/lib/validations/admin";
import { getClientIp } from "@/lib/rate-limit";

// GET /api/admin/campaigns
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

    const [campaigns, total] = await Promise.all([
      prisma.seasonalCampaign.findMany({
        orderBy: [{ isActive: "desc" }, { startDate: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.seasonalCampaign.count(),
    ]);

    return NextResponse.json({
      success: true,
      data: campaigns,
      pagination: paginationMeta(page, limit, total),
    });
  } catch (error) {
    console.error("Error fetching campaigns:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

// POST /api/admin/campaigns
export async function POST(request: NextRequest) {
  const auth = await verifyAdminAccess(request, "admin-write");
  if (!auth.success) return auth.response;

  try {
    const body = await request.json();
    
    // Validate request body
    const validation = createCampaignSchema.safeParse(body);
    if (!validation.success) {
      return validationErrorResponse(validation.error);
    }
    
    const {
      name,
      description,
      campaignType,
      occasion,
      discountType,
      discountValue,
      minBookingValue,
      targetTiers,
      targetServices,
      startDate,
      endDate,
      autoActivate,
    } = validation.data;

    const campaign = await prisma.seasonalCampaign.create({
      data: {
        name,
        description: description || "",
        campaignType: campaignType || "SEASONAL",
        occasion: occasion || "CUSTOM",
        discountType: discountType || "PERCENTAGE",
        discountValue: discountValue || 10,
        minBookingValue: minBookingValue || null,
        targetTiers: JSON.stringify(targetTiers || ["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"]),
        targetServices: JSON.stringify(targetServices || []),
        startDate,
        endDate,
        autoActivate: autoActivate !== false,
        isActive: false,
      },
    });

    // Audit log
    auditLog({
      action: "campaign_created",
      adminId: auth.adminId,
      targetId: campaign.id,
      targetType: "campaign",
      details: { name, discountType, discountValue },
      ip: getClientIp(request),
    });

    return NextResponse.json({
      success: true,
      campaign,
      message: "Campaign created successfully",
    });
  } catch (error) {
    console.error("Error creating campaign:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
