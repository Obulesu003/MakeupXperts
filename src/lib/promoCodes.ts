// Promo Code Generation System
// Handles referral codes, loyalty rewards, and special occasion offers

import prisma from "./prisma";
import { sendVoucherEmail } from "./emailNotifications";
import { sendCampaignSMS } from "./smsNotifications";

// ============================================
// CODE GENERATION
// ============================================

function generatePromoCode(prefix: string, length: number = 8): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = prefix;
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// ============================================
// REFERRAL SYSTEM
// ============================================

export interface ReferralReward {
  referrerId: string;
  referredId: string;
  referrerReward: number;
  referredReward: number;
  referralCode: string;
}

export async function generateReferralCode(userId: string): Promise<string> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { referralCode: true, name: true },
  });

  if (user?.referralCode) {
    return user.referralCode;
  }

  // Generate unique referral code
  let code: string;
  let isUnique = false;

  do {
    const namePrefix = user?.name?.substring(0, 3).toUpperCase() || "REF";
    code = generatePromoCode(namePrefix, 6);

    const existing = await prisma.user.findFirst({
      where: { referralCode: code },
    });

    isUnique = !existing;
  } while (!isUnique);

  // Save the referral code
  await prisma.user.update({
    where: { id: userId },
    data: { referralCode: code },
  });

  return code;
}

export async function applyReferralCode(
  newUserId: string,
  referralCode: string,
): Promise<{ success: boolean; message: string; reward?: ReferralReward }> {
  try {
    // Find the referrer
    const referrer = await prisma.user.findFirst({
      where: { referralCode },
    });

    if (!referrer) {
      return { success: false, message: "Invalid referral code" };
    }

    if (referrer.id === newUserId) {
      return { success: false, message: "Cannot use your own referral code" };
    }

    const newUser = await prisma.user.findUnique({
      where: { id: newUserId },
    });

    if (!newUser) {
      return { success: false, message: "User not found" };
    }

    if (newUser.referredBy) {
      return { success: false, message: "Referral code already applied" };
    }

    // Calculate rewards based on referrer's tier
    const tierRewards: Record<string, { referrer: number; referred: number }> =
      {
        BRONZE: { referrer: 50, referred: 50 },
        SILVER: { referrer: 75, referred: 75 },
        GOLD: { referrer: 100, referred: 100 },
        PLATINUM: { referrer: 150, referred: 150 },
        VIP: { referrer: 200, referred: 200 },
      };

    const rewards = tierRewards[referrer.customerTier] || tierRewards.BRONZE;

    // Update new user with referrer only (No immediate points to prevent fraud)
    await prisma.user.update({
      where: { id: newUserId },
      data: {
        referredBy: referrer.id,
      },
    });

    // Increment referrer stats (optional, good for tracking)
    await prisma.user.update({
      where: { id: referrer.id },
      data: {
        referralCount: { increment: 1 },
      },
    });

    return {
      success: true,
      message: `Referral code applied! Rewards will be credited after your first completed booking.`,
      reward: {
        referrerId: referrer.id,
        referredId: newUserId,
        referrerReward: 0, // Pending
        referredReward: 0, // Pending
        referralCode,
      },
    };
  } catch (error) {
    console.error("Error applying referral code:", error);
    return { success: false, message: "Failed to apply referral code" };
  }
}

// Helper to process rewards upon first booking completion
export async function processReferralReward(
  referrerId: string,
  newUserId: string,
) {
  const referrer = await prisma.user.findUnique({
    where: { id: referrerId },
    select: { id: true, customerTier: true },
  });

  if (!referrer) return null;

  // Calculate rewards based on referrer's tier
  const tierRewards: Record<string, { referrer: number; referred: number }> = {
    BRONZE: { referrer: 50, referred: 50 },
    SILVER: { referrer: 75, referred: 75 },
    GOLD: { referrer: 100, referred: 100 },
    PLATINUM: { referrer: 150, referred: 150 },
    VIP: { referrer: 200, referred: 200 },
  };

  const rewards = tierRewards[referrer.customerTier] || tierRewards.BRONZE;

  await prisma.$transaction([
    // Update new user
    prisma.user.update({
      where: { id: newUserId },
      data: { loyaltyPointsBalance: { increment: rewards.referred } },
    }),
    // Update referrer
    prisma.user.update({
      where: { id: referrer.id },
      data: { loyaltyPointsBalance: { increment: rewards.referrer } },
    }),
  ]);

  return rewards;
}

// ============================================
// BIRTHDAY/ANNIVERSARY OFFERS
// ============================================

export interface SpecialOffer {
  userId: string;
  offerType: "BIRTHDAY" | "ANNIVERSARY" | "MILESTONE";
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  promoCode: string;
  expiresAt: Date;
  message: string;
}

export async function generateBirthdayOffer(
  userId: string,
): Promise<SpecialOffer | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      dateOfBirth: true,
      customerTier: true,
    },
  });

  if (!user || !user.dateOfBirth) {
    return null;
  }

  // Calculate discount based on tier
  const tierDiscounts: Record<string, number> = {
    BRONZE: 10,
    SILVER: 15,
    GOLD: 20,
    PLATINUM: 25,
    VIP: 30,
  };

  const discount = tierDiscounts[user.customerTier] || 10;
  const promoCode = generatePromoCode("BDAY", 6);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // Valid for 7 days

  // Create voucher in database
  await prisma.pointRedemption.create({
    data: {
      userId: user.id,
      itemId: "BIRTHDAY_SPECIAL",
      pointsSpent: 0,
      voucherCode: promoCode,
      voucherValue: discount,
      expiresAt,
    },
  });

  // Send notification
  const message = `🎂 Happy Birthday, ${user.name || "Valued Customer"}! Enjoy ${discount}% off your next booking!`;

  if (user.email) {
    await sendVoucherEmail(
      user.email,
      user.name || "Customer",
      "Birthday Special",
      promoCode,
      discount,
      expiresAt.toLocaleDateString(),
    );
  }

  if (user.phone) {
    await sendCampaignSMS(
      user.phone,
      user.name || "Customer",
      "Birthday Special",
      `${discount}% OFF`,
    );
  }

  return {
    userId: user.id,
    offerType: "BIRTHDAY",
    discountType: "PERCENTAGE",
    discountValue: discount,
    promoCode,
    expiresAt,
    message,
  };
}

export async function generateAnniversaryOffer(
  userId: string,
): Promise<SpecialOffer | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
      customerTier: true,
    },
  });

  if (!user) {
    return null;
  }

  // Check if today is anniversary
  const now = new Date();
  const joinDate = new Date(user.createdAt);
  const isAnniversary =
    now.getMonth() === joinDate.getMonth() &&
    now.getDate() === joinDate.getDate() &&
    now.getFullYear() > joinDate.getFullYear();

  if (!isAnniversary) {
    return null;
  }

  const yearsWithUs = now.getFullYear() - joinDate.getFullYear();

  // Calculate discount based on years + tier
  const baseDiscount = Math.min(yearsWithUs * 5, 25); // 5% per year, max 25%
  const tierBonus: Record<string, number> = {
    BRONZE: 0,
    SILVER: 5,
    GOLD: 10,
    PLATINUM: 15,
    VIP: 20,
  };

  const discount = baseDiscount + (tierBonus[user.customerTier] || 0);
  const promoCode = generatePromoCode(`ANIV${yearsWithUs}`, 5);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 14); // Valid for 14 days

  // Create voucher
  await prisma.pointRedemption.create({
    data: {
      userId: user.id,
      itemId: "ANNIVERSARY_SPECIAL",
      pointsSpent: 0,
      voucherCode: promoCode,
      voucherValue: discount,
      expiresAt,
    },
  });

  const message = `🎉 Happy ${yearsWithUs} Year Anniversary with us, ${user.name || "Valued Customer"}! Enjoy ${discount}% off!`;

  if (user.email) {
    await sendVoucherEmail(
      user.email,
      user.name || "Customer",
      `${yearsWithUs} Year Anniversary`,
      promoCode,
      discount,
      expiresAt.toLocaleDateString(),
    );
  }

  if (user.phone) {
    await sendCampaignSMS(
      user.phone,
      user.name || "Customer",
      "Anniversary Special",
      `${discount}% OFF`,
    );
  }

  return {
    userId: user.id,
    offerType: "ANNIVERSARY",
    discountType: "PERCENTAGE",
    discountValue: discount,
    promoCode,
    expiresAt,
    message,
  };
}

export async function generateMilestoneOffer(
  userId: string,
  milestone: string,
  discountValue: number,
): Promise<SpecialOffer | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, phone: true },
  });

  if (!user) {
    return null;
  }

  const promoCode = generatePromoCode("MILE", 6);
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30); // Valid for 30 days

  // Create voucher
  await prisma.pointRedemption.create({
    data: {
      userId: user.id,
      itemId: `MILESTONE_${milestone}`,
      pointsSpent: 0,
      voucherCode: promoCode,
      voucherValue: discountValue,
      expiresAt,
    },
  });

  const message = `🏆 Congratulations on reaching ${milestone}! You've earned ${discountValue}% off!`;

  if (user.email) {
    await sendVoucherEmail(
      user.email,
      user.name || "Customer",
      `Milestone: ${milestone}`,
      promoCode,
      discountValue,
      expiresAt.toLocaleDateString(),
    );
  }

  return {
    userId: user.id,
    offerType: "MILESTONE",
    discountType: "PERCENTAGE",
    discountValue,
    promoCode,
    expiresAt,
    message,
  };
}

// ============================================
// PROMO CODE VALIDATION
// ============================================

export async function validatePromoCode(
  code: string,
  userId: string,
  serviceType?: string,
  orderAmount?: number,
): Promise<{
  valid: boolean;
  id?: string; // Promo ID for tracking
  discountType?: "PERCENTAGE" | "FIXED";
  discountValue?: number;
  message: string;
}> {
  // Check if it's a voucher code
  const voucher = await prisma.pointRedemption.findFirst({
    where: {
      voucherCode: code,
      userId,
      isUsed: false,
      expiresAt: { gt: new Date() },
    },
  });

  if (voucher) {
    return {
      valid: true,
      discountType: "PERCENTAGE",
      discountValue: Number(voucher.voucherValue ?? 0),
      message: `Voucher applied! ${voucher.voucherValue}% discount`,
    };
  }

  // Check if it's a flash sale
  const flashSale = await prisma.flashSale.findFirst({
    where: {
      name: { contains: code },
      isActive: true,
      startTime: { lte: new Date() },
      endTime: { gt: new Date() },
    },
  });

  if (flashSale) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { customerTier: true },
    });

    if (
      user &&
      flashSale.allowedTiers &&
      flashSale.allowedTiers.includes(user.customerTier)
    ) {
      return {
        valid: true,
        discountType: flashSale.discountType as "PERCENTAGE" | "FIXED",
        discountValue: Number(flashSale.discountValue),
        message: `Flash sale applied! ${flashSale.discountValue}${flashSale.discountType === "PERCENTAGE" ? "%" : "₹"} off`,
      };
    }
  }

  // Check if it's a standard Promo Code
  const promo = await prisma.promoCode.findUnique({
    where: { code: code.toUpperCase() },
  });

  if (promo) {
    // 1. Check Active & Expiry
    if (!promo.isActive)
      return { valid: false, message: "Promo code is inactive" };
    if (promo.validUntil && new Date() > promo.validUntil)
      return { valid: false, message: "Promo code has expired" };

    // 2. Check Usage Limits (Global)
    if (promo.maxUses && promo.usedCount >= promo.maxUses)
      return { valid: false, message: "Promo code usage limit reached" };

    // 2.1 Check Per-User Usage Limit (Anti-Abuse)
    // If a code has a global limit, we enforce 1 use per user to prevent hoarding.
    if (promo.maxUses) {
      const userUsage = await prisma.booking.count({
        where: {
          customerId: userId,
          promoCode: { code: code.toUpperCase() },
          status: { not: "CANCELLED" }, // Count all valid attempts
        },
      });

      if (userUsage >= 1) {
        return {
          valid: false,
          message: "You have already used this limited promo code.",
        };
      }
    }

    // 3. Check Min Order
    if (promo.minOrder && orderAmount && orderAmount < Number(promo.minOrder)) {
      return {
        valid: false,
        message: `Minimum order of ₹${promo.minOrder} required`,
      };
    }

    // 4. Check Target User
    if (promo.targetUserId && promo.targetUserId !== userId) {
      return {
        valid: false,
        message: "This code is not valid for your account",
      };
    }

    // 5. Check Service Restriction
    if (promo.applicableServices && serviceType) {
      try {
        const services = JSON.parse(promo.applicableServices as string);
        if (Array.isArray(services) && !services.includes(serviceType)) {
          return {
            valid: false,
            message: `This code is valid only for: ${services.join(", ")}`,
          };
        }
      } catch (e) {
        // Ignore parse error, treat as generic (or strict fail)
      }
    }

    return {
      valid: true,
      id: promo.id,
      discountType: promo.discountType as "PERCENTAGE" | "FIXED",
      discountValue: Number(promo.discountValue),
      message: "Promo code applied successfully",
    };
  }

  return {
    valid: false,
    message: "Invalid or expired promo code",
  };
}

// ============================================
// BATCH OFFER GENERATION (CRON JOB)
// ============================================

export async function generateDailySpecialOffers(): Promise<{
  birthdayOffers: number;
  anniversaryOffers: number;
}> {
  const today = new Date();
  const todayMonth = today.getMonth() + 1;
  const todayDay = today.getDate();

  // Find users with birthday today
  const birthdayUsers = await prisma.user.findMany({
    where: {
      role: "CUSTOMER",
      dateOfBirth: {
        not: null,
      },
    },
    select: {
      id: true,
      dateOfBirth: true,
    },
  });

  let birthdayCount = 0;
  for (const user of birthdayUsers) {
    if (user.dateOfBirth) {
      const birthMonth = user.dateOfBirth.getMonth() + 1;
      const birthDay = user.dateOfBirth.getDate();

      if (birthMonth === todayMonth && birthDay === todayDay) {
        await generateBirthdayOffer(user.id);
        birthdayCount++;
      }
    }
  }

  // Find users with membership anniversary today
  const anniversaryUsers = await prisma.user.findMany({
    where: {
      role: "CUSTOMER",
    },
    select: {
      id: true,
      createdAt: true,
    },
  });

  let anniversaryCount = 0;
  for (const user of anniversaryUsers) {
    const joinMonth = user.createdAt.getMonth() + 1;
    const joinDay = user.createdAt.getDate();
    const joinYear = user.createdAt.getFullYear();

    if (
      joinMonth === todayMonth &&
      joinDay === todayDay &&
      joinYear < today.getFullYear()
    ) {
      await generateAnniversaryOffer(user.id);
      anniversaryCount++;
    }
  }

  console.log(
    `[SPECIAL OFFERS] Generated ${birthdayCount} birthday offers, ${anniversaryCount} anniversary offers`,
  );

  return {
    birthdayOffers: birthdayCount,
    anniversaryOffers: anniversaryCount,
  };
}
