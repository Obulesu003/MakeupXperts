// Seasonal Campaigns Automation System

import { prisma } from "@/lib/prisma";

// ============================================
// PREDEFINED SEASONAL CAMPAIGNS
// ============================================

export const SEASONAL_CAMPAIGNS = [
  {
    name: "Diwali Glow Special",
    description: "Celebrate the festival of lights with stunning makeup",
    campaignType: "FESTIVAL",
    occasion: "DIWALI",
    discountType: "PERCENTAGE",
    discountValue: 20,
    minBookingValue: 1000,
    targetServices: ["Party Makeup", "Bridal Makeup"],
    targetTiers: [], // All tiers
    // Dates will be set dynamically based on current year
    autoActivate: true,
    emailTemplate: "diwali_special",
    smsTemplate:
      "Celebrate Diwali with 20% OFF on party & bridal makeup! Book now.",
  },
  {
    name: "Wedding Season Bonanza",
    description: "Special discounts for the wedding season",
    campaignType: "WEDDING_SEASON",
    occasion: "WEDDING_SEASON",
    discountType: "PERCENTAGE",
    discountValue: 15,
    minBookingValue: 5000,
    targetServices: ["Bridal Makeup", "Bridal Mehndi"],
    targetTiers: ["GOLD", "PLATINUM", "VIP"],
    autoActivate: true,
    emailTemplate: "wedding_season",
    smsTemplate: "Wedding season special! Get 15% OFF on bridal services.",
  },
  {
    name: "Valentine's Day Romance",
    description: "Look your best this Valentine's Day",
    campaignType: "SPECIAL_EVENT",
    occasion: "VALENTINE",
    discountType: "FIXED_AMOUNT",
    discountValue: 500,
    minBookingValue: 1500,
    targetServices: ["Party Makeup"],
    targetTiers: [],
    autoActivate: true,
    emailTemplate: "valentine_special",
    smsTemplate: "Valentine's special! ₹500 OFF on party makeup.",
  },
  {
    name: "New Year Makeover",
    description: "Start the new year with a fresh look",
    campaignType: "SPECIAL_EVENT",
    occasion: "NEW_YEAR",
    discountType: "PERCENTAGE",
    discountValue: 25,
    minBookingValue: 2000,
    targetServices: ["Party Makeup", "Bridal Makeup"],
    targetTiers: [],
    autoActivate: true,
    emailTemplate: "new_year_special",
    smsTemplate: "New Year special! 25% OFF on all makeup services.",
  },
  {
    name: "Holi Color Festival",
    description: "Pre-Holi and post-Holi beauty care",
    campaignType: "FESTIVAL",
    occasion: "HOLI",
    discountType: "PERCENTAGE",
    discountValue: 15,
    minBookingValue: 1000,
    targetServices: ["Party Makeup"],
    targetTiers: [],
    autoActivate: true,
    emailTemplate: "holi_special",
    smsTemplate: "Holi special! 15% OFF on party makeup services.",
  },
  {
    name: "Christmas Beauty Bash",
    description: "Holiday season special offers",
    campaignType: "FESTIVAL",
    occasion: "CHRISTMAS",
    discountType: "PERCENTAGE",
    discountValue: 20,
    minBookingValue: 1500,
    targetServices: ["Party Makeup"],
    targetTiers: [],
    autoActivate: true,
    emailTemplate: "christmas_special",
    smsTemplate: "Christmas special! 20% OFF on party makeup.",
  },
];

// ============================================
// CAMPAIGN DATE CALCULATOR
// ============================================

function getCampaignDates(
  occasion: string,
  year: number,
): { startDate: Date; endDate: Date } {
  const dates: Record<string, { start: string; end: string }> = {
    DIWALI: { start: "10-20", end: "11-05" }, // Oct 20 - Nov 5
    WEDDING_SEASON: { start: "11-01", end: "02-28" }, // Nov 1 - Feb 28
    VALENTINE: { start: "02-10", end: "02-14" }, // Feb 10-14
    NEW_YEAR: { start: "12-26", end: "01-05" }, // Dec 26 - Jan 5
    HOLI: { start: "03-01", end: "03-15" }, // Mar 1-15
    CHRISTMAS: { start: "12-20", end: "12-26" }, // Dec 20-26
  };

  const dateRange = dates[occasion];
  if (!dateRange) {
    // Default to current date + 30 days
    return {
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    };
  }

  const [startMonth, startDay] = dateRange.start.split("-").map(Number);
  const [endMonth, endDay] = dateRange.end.split("-").map(Number);

  const startYear = year;
  let endYear = year;

  // Handle year transition (e.g., Dec to Jan)
  if (endMonth < startMonth) {
    endYear = year + 1;
  }

  return {
    startDate: new Date(startYear, startMonth - 1, startDay),
    endDate: new Date(endYear, endMonth - 1, endDay, 23, 59, 59),
  };
}

// ============================================
// INITIALIZE SEASONAL CAMPAIGNS
// ============================================

export async function initializeSeasonalCampaigns() {
  try {
    const currentYear = new Date().getFullYear();

    for (const campaign of SEASONAL_CAMPAIGNS) {
      const { startDate, endDate } = getCampaignDates(
        campaign.occasion,
        currentYear,
      );

      await prisma.seasonalCampaign.upsert({
        where: { id: `${campaign.occasion}_${currentYear}` },
        update: {
          ...campaign,
          targetTiers: JSON.stringify(campaign.targetTiers),
          targetServices: JSON.stringify(campaign.targetServices),
          startDate,
          endDate,
        },
        create: {
          ...campaign,
          targetTiers: JSON.stringify(campaign.targetTiers),
          targetServices: JSON.stringify(campaign.targetServices),
          startDate,
          endDate,
          isActive: false, // Will be activated automatically
        },
      });
    }

    return { success: true, count: SEASONAL_CAMPAIGNS.length };
  } catch (error) {
    console.error("Error initializing seasonal campaigns:", error);
    return { success: false, error };
  }
}

// ============================================
// CHECK AND ACTIVATE CAMPAIGNS
// ============================================

export async function checkAndActivateCampaigns() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Activate campaigns that should start today
    const toActivate = await prisma.seasonalCampaign.updateMany({
      where: {
        autoActivate: true,
        startDate: { lte: today },
        endDate: { gte: today },
        isActive: false,
      },
      data: { isActive: true },
    });

    // Deactivate expired campaigns
    const toDeactivate = await prisma.seasonalCampaign.updateMany({
      where: {
        endDate: { lt: today },
        isActive: true,
      },
      data: { isActive: false },
    });

    // Get newly activated campaigns for notifications
    const newlyActivated = await prisma.seasonalCampaign.findMany({
      where: {
        startDate: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
        isActive: true,
      },
    });

    // Send notifications for newly activated campaigns
    for (const campaign of newlyActivated) {
      await notifyCampaignCustomers(campaign.id);
    }

    return {
      success: true,
      activated: toActivate.count,
      deactivated: toDeactivate.count,
      notified: newlyActivated.length,
    };
  } catch (error) {
    console.error("Error checking and activating campaigns:", error);
    return { success: false, error };
  }
}

// ============================================
// GET ACTIVE CAMPAIGNS
// ============================================

export async function getActiveCampaigns(userId?: string) {
  try {
    const now = new Date();

    const campaigns = await prisma.seasonalCampaign.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: { startDate: "asc" },
      take: 50 // Enforce Limit for active campaigns list
    });

    // If userId provided, check tier eligibility
    if (userId) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { customerTier: true },
      });

      const eligibleCampaigns = campaigns.filter((campaign) => {
        const tiers = JSON.parse(campaign.targetTiers || "[]");
        if (tiers.length === 0) return true;
        return user && tiers.includes(user.customerTier);
      });

      return { success: true, campaigns: eligibleCampaigns };
    }

    return { success: true, campaigns };
  } catch (error) {
    console.error("Error getting active campaigns:", error);
    return { success: false, error };
  }
}

// ============================================
// APPLY CAMPAIGN DISCOUNT
// ============================================

export async function applyCampaignDiscount(
  userId: string,
  campaignId: string,
  bookingId: string,
  bookingAmount: number,
) {
  try {
    const campaign = await prisma.seasonalCampaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign || !campaign.isActive) {
      return { success: false, error: "Campaign not available" };
    }

    // Check if booking meets minimum value
    if (campaign.minBookingValue && bookingAmount < Number(campaign.minBookingValue)) {
      return {
        success: false,
        error: `Minimum booking value is ₹${campaign.minBookingValue}`,
      };
    }

    // Check tier eligibility
    const tiers = JSON.parse(campaign.targetTiers || "[]");
    if (tiers.length > 0) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { customerTier: true },
      });

      if (!user || !tiers.includes(user.customerTier)) {
        return {
          success: false,
          error: `This campaign is only for ${tiers.join(", ")} tiers`,
        };
      }
    }

    // Calculate discount
    let discountAmount = 0;
    if (campaign.discountType === "PERCENTAGE") {
      discountAmount = (bookingAmount * Number(campaign.discountValue)) / 100;
    } else {
      discountAmount = Number(campaign.discountValue);
    }

    // Create campaign usage record
    await prisma.campaignUsage.create({
      data: {
        campaignId,
        userId,
        bookingId,
        discountApplied: discountAmount,
      },
    });

    return {
      success: true,
      discount: discountAmount,
      finalAmount: bookingAmount - discountAmount,
    };
  } catch (error) {
    console.error("Error applying campaign discount:", error);
    return { success: false, error: "Error applying discount" };
  }
}

// ============================================
// NOTIFY CAMPAIGN CUSTOMERS
// ============================================

export async function notifyCampaignCustomers(campaignId: string) {
  try {
    const campaign = await prisma.seasonalCampaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) {
      return { success: false, error: "Campaign not found" };
    }

    // Get eligible customers
    const whereClause: any = {
      role: "CUSTOMER",
      customerStatus: "ACTIVE",
    };

    const tiers = JSON.parse(campaign.targetTiers || "[]");
    if (tiers.length > 0) {
      whereClause.customerTier = { in: tiers };
    }

    const eligibleCustomers = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
      },
    });

    // Send email/SMS notifications
    console.log(
      `Notifying ${eligibleCustomers.length} customers about campaign: ${campaign.name}`,
    );

    // Batch send emails
    const { sendCampaignEmail } = await import("@/lib/emailNotifications");

    // Process in chunks of 20 to avoid rate limits/timeouts if strictly needed,
    // but for now Promise.allSettled is better than serial loop
    const results = await Promise.allSettled(
      eligibleCustomers.map((customer) =>
        sendCampaignEmail(
          customer.email,
          customer.name || "Valued Customer",
          campaign.name,
          campaign.discountType === "PERCENTAGE"
            ? `${campaign.discountValue}% OFF`
            : `₹${campaign.discountValue} OFF`,
          new Date(campaign.endDate).toLocaleDateString(),
        ),
      ),
    );

    const sent = results.filter(
      (r) => r.status === "fulfilled" && r.value?.success,
    ).length;
    console.log(`[CAMPAIGN] Sent ${sent} emails for ${campaign.name}`);

    return {
      success: true,
      notified: eligibleCustomers.length,
      customers: eligibleCustomers,
    };
  } catch (error) {
    console.error("Error notifying campaign customers:", error);
    return { success: false, error };
  }
}

// ============================================
// GET CAMPAIGN STATS
// ============================================

export async function getCampaignStats(campaignId: string) {
  try {
    const campaign = await prisma.seasonalCampaign.findUnique({
      where: { id: campaignId },
      include: {
        campaignUsage: {
          include: {
            user: {
              select: {
                name: true,
                customerTier: true,
              },
            },
          },
        },
      },
    });

    if (!campaign) {
      return { success: false, error: "Campaign not found" };
    }

    const totalUsage = campaign.campaignUsage.length;
    const totalDiscount = campaign.campaignUsage.reduce(
      (sum, usage) => sum + Number(usage.discountApplied),
      0,
    );

    const tierBreakdown = campaign.campaignUsage.reduce((acc: any, usage) => {
      const tier = usage.user.customerTier;
      acc[tier] = (acc[tier] || 0) + 1;
      return acc;
    }, {});

    return {
      success: true,
      stats: {
        totalUsage,
        totalDiscount,
        avgDiscountPerBooking: totalUsage > 0 ? totalDiscount / totalUsage : 0,
        tierBreakdown,
        usage: campaign.campaignUsage,
      },
    };
  } catch (error) {
    console.error("Error getting campaign stats:", error);
    return { success: false, error };
  }
}

// ============================================
// CREATE CUSTOM CAMPAIGN
// ============================================

export async function createCustomCampaign(data: {
  name: string;
  description: string;
  campaignType: string;
  occasion: string;
  discountType: string;
  discountValue: number;
  minBookingValue?: number;
  targetTiers?: string[];
  targetServices?: string[];
  startDate: Date;
  endDate: Date;
  autoActivate?: boolean;
}) {
  try {
    const campaign = await prisma.seasonalCampaign.create({
      data: {
        name: data.name,
        description: data.description,
        campaignType: data.campaignType,
        occasion: data.occasion,
        discountType: data.discountType,
        discountValue: data.discountValue,
        minBookingValue: data.minBookingValue,
        targetTiers: JSON.stringify(data.targetTiers || []),
        targetServices: JSON.stringify(data.targetServices || []),
        startDate: data.startDate,
        endDate: data.endDate,
        autoActivate: data.autoActivate ?? true,
        isActive: false,
      },
    });

    return { success: true, campaign };
  } catch (error) {
    console.error("Error creating custom campaign:", error);
    return { success: false, error };
  }
}
