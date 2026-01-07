// Loyalty Points Marketplace System

import { prisma } from "@/lib/prisma";
import { getLoyaltyPointsBalance } from "./analytics";
import { generateDiscountCode } from "./loyalty";

// ============================================
// PREDEFINED MARKETPLACE ITEMS
// ============================================

export const MARKETPLACE_ITEMS = [
  {
    name: "₹100 Discount Voucher",
    description: "Get ₹100 off on your next booking (Min. ₹500)",
    pointsCost: 100,
    cashValue: 100,
    itemType: "DISCOUNT_VOUCHER",
    itemDetails: JSON.stringify({ discountValue: 100, minBooking: 500 }),
    expiryDays: 30,
  },
  {
    name: "₹500 Discount Voucher",
    description: "Get ₹500 off on your next booking (Min. ₹2000)",
    pointsCost: 500,
    cashValue: 500,
    itemType: "DISCOUNT_VOUCHER",
    itemDetails: JSON.stringify({ discountValue: 500, minBooking: 2000 }),
    expiryDays: 60,
  },
  {
    name: "₹1000 Discount Voucher",
    description: "Get ₹1000 off on your next booking (Min. ₹5000)",
    pointsCost: 1000,
    cashValue: 1000,
    itemType: "DISCOUNT_VOUCHER",
    itemDetails: JSON.stringify({ discountValue: 1000, minBooking: 5000 }),
    minTier: "SILVER",
    expiryDays: 90,
  },
  {
    name: "Free Party Makeup",
    description: "Complimentary party makeup session",
    pointsCost: 800,
    cashValue: 1500,
    itemType: "FREE_SERVICE",
    itemDetails: JSON.stringify({ serviceType: "Party Makeup" }),
    minTier: "SILVER",
    expiryDays: 45,
  },
  {
    name: "Free Bridal Trial",
    description: "Complimentary bridal makeup trial session",
    pointsCost: 1500,
    cashValue: 3000,
    itemType: "FREE_SERVICE",
    itemDetails: JSON.stringify({ serviceType: "Bridal Trial" }),
    minTier: "GOLD",
    expiryDays: 60,
  },
  {
    name: "1-Month Gold Tier Upgrade",
    description: "Enjoy Gold tier benefits for 30 days",
    pointsCost: 2000,
    cashValue: 5000,
    itemType: "TIER_UPGRADE",
    itemDetails: JSON.stringify({ tier: "GOLD", duration: 30 }),
    minTier: "SILVER",
    expiryDays: 7,
  },
  {
    name: "Donate to Beauty for All",
    description: "Support underprivileged women with beauty services",
    pointsCost: 500,
    cashValue: 500,
    itemType: "CHARITY",
    itemDetails: JSON.stringify({ charity: "Beauty for All Foundation" }),
    expiryDays: 365,
  },
  {
    name: "₹2000 Gift Card",
    description: "Gift card for friends and family",
    pointsCost: 2000,
    cashValue: 2000,
    itemType: "GIFT_CARD",
    itemDetails: JSON.stringify({ value: 2000 }),
    minTier: "GOLD",
    expiryDays: 180,
  },
];

// ============================================
// INITIALIZE MARKETPLACE ITEMS
// ============================================

export async function initializeMarketplace() {
  try {
    for (const item of MARKETPLACE_ITEMS) {
      await prisma.marketplaceItem.upsert({
        where: { id: item.name }, // Using name as unique identifier
        update: item,
        create: item,
      });
    }
    return { success: true, count: MARKETPLACE_ITEMS.length };
  } catch (error) {
    console.error("Error initializing marketplace:", error);
    return { success: false, error };
  }
}

// ============================================
// GET MARKETPLACE ITEMS
// ============================================

export async function getMarketplaceItems(userId?: string) {
  try {
    const items = await prisma.marketplaceItem.findMany({
      where: { isActive: true },
      orderBy: { pointsCost: "asc" },
      take: 100 // Enforce Limit
    });

    // If userId provided, check eligibility
    if (userId) {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { customerTier: true },
      });

      const pointsBalance = await getLoyaltyPointsBalance(userId);

      const itemsWithEligibility = items.map((item) => ({
        ...item,
        canAfford:
          pointsBalance.success &&
          (pointsBalance.total || 0) >= item.pointsCost,
        tierEligible:
          !item.minTier || (user?.customerTier || "BRONZE") >= item.minTier,
        eligible:
          pointsBalance.success &&
          (pointsBalance.total || 0) >= item.pointsCost &&
          (!item.minTier || (user?.customerTier || "BRONZE") >= item.minTier),
      }));

      return { success: true, items: itemsWithEligibility };
    }

    return { success: true, items };
  } catch (error) {
    console.error("Error getting marketplace items:", error);
    return { success: false, error };
  }
}

// ============================================
// REDEEM POINTS
// ============================================

export async function redeemPoints(userId: string, itemId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { customerTier: true, email: true, name: true },
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    const item = await prisma.marketplaceItem.findUnique({
      where: { id: itemId },
    });

    if (!item || !item.isActive) {
      return { success: false, error: "Item not available" };
    }

    // Check tier eligibility
    if (item.minTier && user.customerTier < item.minTier) {
      return {
        success: false,
        error: `This item requires ${item.minTier} tier or higher`,
      };
    }

    // Check points balance
    const pointsBalance = await getLoyaltyPointsBalance(userId);
    if (
      !pointsBalance.success ||
      (pointsBalance.total || 0) < item.pointsCost
    ) {
      return { success: false, error: "Insufficient points" };
    }

    // Check stock
    if (item.availableStock !== null && item.availableStock <= 0) {
      return { success: false, error: "Item out of stock" };
    }

    // Use transaction for atomic operation
    const result = await prisma.$transaction(async (tx) => {
      // Deduct points
      await tx.loyaltyPoint.create({
        data: {
          userId,
          points: -item.pointsCost,
          reason: `Redeemed: ${item.name}`,
          type: "REDEMPTION",
        },
      });

      // Generate voucher code if applicable
      let voucherCode = null;
      let voucherValue = null;

      if (
        item.itemType === "DISCOUNT_VOUCHER" ||
        item.itemType === "GIFT_CARD"
      ) {
        voucherCode = generateDiscountCode();
        const details = JSON.parse(item.itemDetails);
        voucherValue = details.discountValue || details.value;
      }

      // Create redemption record
      const redemption = await tx.pointRedemption.create({
        data: {
          userId,
          itemId,
          pointsSpent: item.pointsCost,
          voucherCode,
          voucherValue,
          expiresAt: new Date(
            Date.now() + item.expiryDays * 24 * 60 * 60 * 1000,
          ),
        },
      });

      // Update stock if applicable
      if (item.availableStock !== null) {
        await tx.marketplaceItem.update({
          where: { id: itemId },
          data: { availableStock: { decrement: 1 } },
        });
      }

      // Handle tier upgrade
      if (item.itemType === "TIER_UPGRADE") {
        const details = JSON.parse(item.itemDetails);
        // TODO: Implement temporary tier upgrade logic
      }

      return redemption;
    });

    // TODO: Send confirmation email

    return {
      success: true,
      redemption: result,
      message: "Points redeemed successfully!",
    };
  } catch (error) {
    console.error("Error redeeming points:", error);
    return { success: false, error: "Error processing redemption" };
  }
}

// ============================================
// GET USER REDEMPTIONS
// ============================================

export async function getUserRedemptions(userId: string) {
  try {
    const redemptions = await prisma.pointRedemption.findMany({
      where: { userId },
      include: { item: true },
      orderBy: { createdAt: "desc" },
    });

    const active = redemptions.filter(
      (r) => !r.isUsed && (!r.expiresAt || r.expiresAt > new Date()),
    );

    const expired = redemptions.filter(
      (r) => !r.isUsed && r.expiresAt && r.expiresAt <= new Date(),
    );

    const used = redemptions.filter((r) => r.isUsed);

    return {
      success: true,
      redemptions: {
        all: redemptions,
        active,
        expired,
        used,
      },
      stats: {
        totalRedeemed: redemptions.length,
        totalPointsSpent: redemptions.reduce(
          (sum, r) => sum + r.pointsSpent,
          0,
        ),
        activeVouchers: active.length,
      },
    };
  } catch (error) {
    console.error("Error getting user redemptions:", error);
    return { success: false, error };
  }
}

// ============================================
// USE VOUCHER
// ============================================

export async function useVoucher(voucherCode: string, bookingId: string) {
  try {
    const redemption = await prisma.pointRedemption.findUnique({
      where: { voucherCode },
      include: { item: true },
    });

    if (!redemption) {
      return { success: false, error: "Invalid voucher code" };
    }

    if (redemption.isUsed) {
      return { success: false, error: "Voucher already used" };
    }

    if (redemption.expiresAt && redemption.expiresAt < new Date()) {
      return { success: false, error: "Voucher expired" };
    }

    // Mark as used
    await prisma.pointRedemption.update({
      where: { voucherCode },
      data: {
        isUsed: true,
        usedAt: new Date(),
      },
    });

    return {
      success: true,
      discount: redemption.voucherValue || 0,
      message: "Voucher applied successfully",
    };
  } catch (error) {
    console.error("Error using voucher:", error);
    return { success: false, error: "Error applying voucher" };
  }
}

// ============================================
// EXPIRE OLD VOUCHERS
// ============================================

export async function expireOldVouchers() {
  try {
    const now = new Date();

    const result = await prisma.pointRedemption.updateMany({
      where: {
        isUsed: false,
        expiresAt: { lt: now },
      },
      data: {
        // Mark as expired (we can add a status field if needed)
      },
    });

    return {
      success: true,
      expired: result.count,
    };
  } catch (error) {
    console.error("Error expiring old vouchers:", error);
    return { success: false, error };
  }
}
