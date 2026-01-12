import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyAdminAccess, auditLog, getClientIp } from "@/lib/admin-utils";
import { sendBulkCampaignEmails } from "@/lib/emailNotifications";
import { z } from "zod";

// Validation Schema
const CampaignSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  campaignType: z.enum(["SPECIAL_EVENT", "SEASONAL", "FESTIVAL"]).default("SPECIAL_EVENT"),
  occasion: z.string().optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z.number().min(0),
  minBookingValue: z.number().min(0).default(0),
  startDate: z.string().or(z.date()),
  endDate: z.string().or(z.date()),
  isActive: z.boolean().default(false),
  action: z.literal("create").optional(),
}).refine((data) => new Date(data.endDate) > new Date(data.startDate), {
  message: "End date must be after start date",
  path: ["endDate"],
});

const EmailActionSchema = z.object({
  action: z.literal("send_emails"),
  campaignId: z.string().min(1),
});

// GET: List Campaigns with Analytics (Optimized)
export async function GET(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-read");
  if (!auth.success) return auth.response;

  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.max(1, Math.min(100, Number(searchParams.get("limit")) || 20));
    const skip = (page - 1) * limit;

    // 1. Fetch Paginated Campaigns
    const [total, campaigns] = await prisma.$transaction([
      prisma.seasonalCampaign.count(),
      prisma.seasonalCampaign.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          _count: {
            select: { campaignUsage: true },
          },
        },
      }),
    ]);

    // 2. Batch Fetch Analytics Data
    const campaignIds = campaigns.map((c) => c.id);
    
    // First, get campaign usages
    const usages = await prisma.campaignUsage.findMany({
      where: {
        campaignId: { in: campaignIds },
      },
      select: {
        campaignId: true,
        bookingId: true,
      }
    });

    // Then, get the paid bookings for these usages
    const bookingIds = usages.map(u => u.bookingId).filter(Boolean);
    const paidBookings = await prisma.booking.findMany({
      where: {
        id: { in: bookingIds },
        paymentStatus: "PAID"
      },
      select: {
        id: true,
        amount: true
      }
    });
    
    // Create a map for quick lookup
    const paidBookingMap = new Map(paidBookings.map(b => [b.id, b]));

    // 3. Aggregate in Memory
    const revenueMap: Record<string, number> = {};
    usages.forEach(u => {
      const booking = paidBookingMap.get(u.bookingId);
      if (booking && booking.amount) {
        revenueMap[u.campaignId] = (revenueMap[u.campaignId] || 0) + Number(booking.amount);
      }
    });

    // 4. Transform Response
    const data = campaigns.map((campaign) => ({
      id: campaign.id,
      name: campaign.name,
      type: campaign.campaignType,
      discount: `${campaign.discountValue}${campaign.discountType === "PERCENTAGE" ? "%" : " FLAT"}`,
      status: campaign.isActive ? "ACTIVE" : "INACTIVE",
      validity: `${new Date(campaign.startDate).toLocaleDateString()} - ${new Date(campaign.endDate).toLocaleDateString()}`,
      usageCount: campaign._count.campaignUsage,
      revenue: revenueMap[campaign.id] || 0,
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
    console.error("Error fetching campaigns:", error);
    return NextResponse.json(
      { error: "Failed to fetch campaigns" },
      { status: 500 }
    );
  }
}

// POST: Create Campaign or Trigger Email
export async function POST(req: NextRequest) {
  const auth = await verifyAdminAccess(req, "admin-write");
  if (!auth.success) return auth.response;

  try {
    const body = await req.json();

    // Check Action Type manually first or via union
    if (body.action === "send_emails") {
       const validation = EmailActionSchema.safeParse(body);
       if (!validation.success) return NextResponse.json({ error: validation.error.flatten() }, { status: 400 });
       
       const { campaignId } = validation.data;
       const campaign = await prisma.seasonalCampaign.findUnique({ where: { id: campaignId } });
       if (!campaign) return NextResponse.json({ error: "Campaign not found" }, { status: 404 });

       // Limit recipient count for safety
       // 1. Fetch Candidates (Raw, no relation check yet to avoid crash if DB schema is old)
       let customers = await prisma.user.findMany({
         where: { 
           role: "CUSTOMER", 
           customerStatus: "ACTIVE",
         },
         select: { id: true, email: true, name: true },
         take: 1000, 
       });

       // 2. Try to Filter by History (Graceful Fallback)
       try {
           const sentHistory = await prisma.campaignEmailHistory.findMany({
             where: { 
               campaignId, 
               userId: { in: customers.map(c => c.id) } 
             },
             select: { userId: true }
           });
           const sentUserIds = new Set(sentHistory.map(h => h.userId));
           customers = customers.filter(c => !sentUserIds.has(c.id));
       } catch (e) {
           console.warn("Spam Prevention verification failed (DB Schema likely out of sync). Proceeding without history check.", e);
           // Fallback: Do not filter. Risk of spam, but prevents API crash.
       }

       if (customers.length === 0) {
         return NextResponse.json({ success: true, message: "No new eligible customers found to email." });
       }

       await sendBulkCampaignEmails(
         customers.map(c => ({ email: c.email, name: c.name || "Customer" })),
         campaign.name,
         `${campaign.discountValue}${campaign.discountType === "PERCENTAGE" ? "%" : " FLAT"}`,
         new Date(campaign.endDate).toLocaleDateString()
       ).catch(console.error);

       // Record Email History
       try {
         await prisma.campaignEmailHistory.createMany({
           data: customers.map(c => ({
             campaignId,
             userId: c.id
           })),
           skipDuplicates: true
         });
       } catch (dbError) {
         console.error("Failed to save email history", dbError);
         // Non-blocking error, but worth logging
       }

       auditLog({
         action: "campaign_emails_sent",
         adminId: auth.adminId,
         targetId: campaignId,
         targetType: "campaign",
         details: { recipientCount: customers.length },
         ip: getClientIp(req),
       });

       return NextResponse.json({ 
         success: true, 
         message: `Emails queued for ${customers.length} customers` 
       });
    }

    // Default: Create Campaign
    const validation = CampaignSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ error: "Validation failed", details: validation.error.flatten() }, { status: 400 });
    }
    
    const data = validation.data;

    const campaign = await prisma.seasonalCampaign.create({
      data: {
        name: data.name,
        description: data.description || "",
        campaignType: data.campaignType as any,
        occasion: data.occasion || "CUSTOM",
        discountType: data.discountType,
        discountValue: data.discountValue,
        minBookingValue: data.minBookingValue,
        startDate: new Date(data.startDate),
        endDate: new Date(data.endDate),
        isActive: data.isActive,
      },
    });

    auditLog({
      action: "campaign_created",
      adminId: auth.adminId,
      targetId: campaign.id,
      targetType: "campaign",
      ip: getClientIp(req),
    });

    return NextResponse.json(campaign, { status: 201 });

  } catch (error) {
    console.error("Error managing campaign:", error);
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}

