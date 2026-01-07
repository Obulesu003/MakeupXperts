// Gamification System - Achievements & Leaderboards

import { prisma } from "@/lib/prisma";
import { awardLoyaltyPoints } from "./analytics";

// ============================================
// PREDEFINED ACHIEVEMENTS
// ============================================

export const ACHIEVEMENTS = [
  {
    name: "First Steps",
    description: "Complete your first booking",
    icon: "🎯",
    category: "MILESTONE",
    criteriaType: "BOOKINGS",
    criteriaThreshold: 1,
    pointsReward: 100,
  },
  {
    name: "Beauty Enthusiast",
    description: "Complete 5 bookings",
    icon: "⭐",
    category: "MILESTONE",
    criteriaType: "BOOKINGS",
    criteriaThreshold: 5,
    pointsReward: 250,
    discountReward: 5,
  },
  {
    name: "Loyal Customer",
    description: "Complete 10 bookings",
    icon: "👑",
    category: "MILESTONE",
    criteriaType: "BOOKINGS",
    criteriaThreshold: 10,
    pointsReward: 500,
    discountReward: 10,
  },
  {
    name: "VIP Member",
    description: "Complete 20 bookings",
    icon: "💎",
    category: "MILESTONE",
    criteriaType: "BOOKINGS",
    criteriaThreshold: 20,
    pointsReward: 1000,
    discountReward: 15,
  },
  {
    name: "Big Spender",
    description: "Spend ₹50,000",
    icon: "💰",
    category: "SPENDING",
    criteriaType: "SPENDING",
    criteriaThreshold: 50000,
    pointsReward: 1000,
  },
  {
    name: "Platinum Spender",
    description: "Spend ₹100,000",
    icon: "💎",
    category: "SPENDING",
    criteriaType: "SPENDING",
    criteriaThreshold: 100000,
    pointsReward: 2500,
    discountReward: 20,
  },
  {
    name: "Review Master",
    description: "Write 10 reviews",
    icon: "✍️",
    category: "ENGAGEMENT",
    criteriaType: "REVIEWS",
    criteriaThreshold: 10,
    pointsReward: 300,
  },
  {
    name: "Influencer",
    description: "Write 25 reviews",
    icon: "🌟",
    category: "ENGAGEMENT",
    criteriaType: "REVIEWS",
    criteriaThreshold: 25,
    pointsReward: 750,
    discountReward: 10,
  },
  {
    name: "Referral Champion",
    description: "Refer 5 friends",
    icon: "🤝",
    category: "SOCIAL",
    criteriaType: "REFERRALS",
    criteriaThreshold: 5,
    pointsReward: 750,
    discountReward: 15,
  },
  {
    name: "Ambassador",
    description: "Refer 10 friends",
    icon: "🏆",
    category: "SOCIAL",
    criteriaType: "REFERRALS",
    criteriaThreshold: 10,
    pointsReward: 2000,
    discountReward: 25,
  },
];

// ============================================
// INITIALIZE ACHIEVEMENTS
// ============================================

export async function initializeAchievements() {
  try {
    for (const achievement of ACHIEVEMENTS) {
      await prisma.achievement.upsert({
        where: { name: achievement.name },
        update: { ...achievement, isActive: true },
        create: { ...achievement, isActive: true },
      });
    }
    return { success: true, count: ACHIEVEMENTS.length };
  } catch (error) {
    console.error("Error initializing achievements:", error);
    return { success: false, error };
  }
}

// ============================================
// CHECK AND UNLOCK ACHIEVEMENTS
// ============================================

export async function checkAchievements(userId: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        totalBookings: true,
        totalSpent: true,
        totalReviews: true,
        referralCode: true,
      },
    });

    if (!user) return { success: false, error: "User not found" };

    // Get referral count
    const referralCount = await prisma.user.count({
      where: { referredBy: user.referralCode },
    });

    // Get all achievements
    const achievements = await prisma.achievement.findMany({
      where: { isActive: true },
    });

    // Get user's current achievements
    const userAchievements = await prisma.userAchievement.findMany({
      where: { userId },
    });

    const unlockedAchievementIds = new Set(
      userAchievements.map((ua) => ua.achievementId),
    );

    const newlyUnlocked = [];

    for (const achievement of achievements) {
      // Skip if already unlocked
      if (unlockedAchievementIds.has(achievement.id)) continue;

      let currentValue = 0;

      // Get current value based on criteria type
      switch (achievement.criteriaType) {
        case "BOOKINGS":
          currentValue = user.totalBookings;
          break;
        case "SPENDING":
          currentValue = Number(user.totalSpent);
          break;
        case "REVIEWS":
          currentValue = user.totalReviews;
          break;
        case "REFERRALS":
          currentValue = referralCount;
          break;
      }

      // Check if achievement is unlocked
      if (currentValue >= achievement.criteriaThreshold) {
        // Unlock achievement
        await prisma.userAchievement.create({
          data: {
            userId,
            achievementId: achievement.id,
            progress: currentValue,
            isCompleted: true,
          },
        });

        // Award points
        await awardLoyaltyPoints(
          userId,
          achievement.pointsReward,
          `Achievement unlocked: ${achievement.name}`,
          "ACHIEVEMENT",
        );

        // Award discount if applicable
        if (achievement.discountReward) {
          const { generateDiscountCode } = await import("./loyalty");
          const discountCode = generateDiscountCode();

          await prisma.customerDiscount.create({
            data: {
              userId,
              code: discountCode,
              discountType: "PERCENTAGE",
              discountValue: achievement.discountReward,
              reason: `Achievement: ${achievement.name}`,
              validFrom: new Date(),
              validUntil: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
              maxUsage: 3,
            },
          });
        }

        newlyUnlocked.push(achievement);
      }
    }

    return {
      success: true,
      newlyUnlocked,
      totalUnlocked: userAchievements.length + newlyUnlocked.length,
    };
  } catch (error) {
    console.error("Error checking achievements:", error);
    return { success: false, error };
  }
}

// ============================================
// GET USER ACHIEVEMENTS
// ============================================

export async function getUserAchievements(userId: string) {
  try {
    const userAchievements = await prisma.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
      orderBy: { unlockedAt: "desc" },
    });

    const allAchievements = await prisma.achievement.findMany({
      where: { isActive: true },
    });

    const unlockedIds = new Set(userAchievements.map((ua) => ua.achievementId));

    const locked = allAchievements.filter((a) => !unlockedIds.has(a.id));

    return {
      success: true,
      unlocked: userAchievements,
      locked,
      totalUnlocked: userAchievements.length,
      totalAchievements: allAchievements.length,
      completionRate:
        allAchievements.length > 0
          ? (userAchievements.length / allAchievements.length) * 100
          : 0,
    };
  } catch (error) {
    console.error("Error getting user achievements:", error);
    return { success: false, error };
  }
}

// ============================================
// UPDATE LEADERBOARD
// ============================================

export async function updateLeaderboard(
  category: "SPENDING" | "BOOKINGS" | "REVIEWS" | "REFERRALS" | "POINTS",
  period: "MONTHLY" | "YEARLY" | "ALL_TIME",
) {
  try {
    let users: any[] = [];

    // Get users based on category
    switch (category) {
      case "SPENDING":
        users = await prisma.user.findMany({
          where: { role: "CUSTOMER" },
          select: { id: true, totalSpent: true },
          orderBy: { totalSpent: "desc" },
          take: 100,
        });
        break;

      case "BOOKINGS":
        users = await prisma.user.findMany({
          where: { role: "CUSTOMER" },
          select: { id: true, totalBookings: true },
          orderBy: { totalBookings: "desc" },
          take: 100,
        });
        break;

      case "REVIEWS":
        users = await prisma.user.findMany({
          where: { role: "CUSTOMER" },
          select: { id: true, totalReviews: true },
          orderBy: { totalReviews: "desc" },
          take: 100,
        });
        break;

      case "REFERRALS":
        // Count referrals for each user
        const allUsers = await prisma.user.findMany({
          where: { role: "CUSTOMER" },
          select: { id: true, referralCode: true },
        });

        const referralCounts = await Promise.all(
          allUsers.map(async (user) => {
            const count = await prisma.user.count({
              where: { referredBy: user.referralCode },
            });
            return { id: user.id, referralCount: count };
          }),
        );

        users = referralCounts
          .filter((u) => u.referralCount > 0)
          .sort((a, b) => b.referralCount - a.referralCount)
          .slice(0, 100);
        break;

      case "POINTS":
        // Get total points for each user
        const pointsData = await prisma.loyaltyPoint.groupBy({
          by: ["userId"],
          _sum: { points: true },
          orderBy: { _sum: { points: "desc" } },
          take: 100,
        });

        users = pointsData.map((p) => ({
          id: p.userId,
          totalPoints: p._sum.points || 0,
        }));
        break;
    }

    // Update leaderboard entries
    for (let i = 0; i < users.length; i++) {
      const user = users[i];
      const rank = i + 1;

      let score = 0;
      switch (category) {
        case "SPENDING":
          score = Number(user.totalSpent || 0);
          break;
        case "BOOKINGS":
          score = user.totalBookings || 0;
          break;
        case "REVIEWS":
          score = user.totalReviews || 0;
          break;
        case "REFERRALS":
          score = user.referralCount || 0;
          break;
        case "POINTS":
          score = user.totalPoints || 0;
          break;
      }

      await prisma.leaderboard.upsert({
        where: {
          userId_category_period: {
            userId: user.id,
            category,
            period,
          },
        },
        update: { rank, score },
        create: {
          userId: user.id,
          category,
          period,
          rank,
          score,
        },
      });
    }

    return { success: true, updated: users.length };
  } catch (error) {
    console.error("Error updating leaderboard:", error);
    return { success: false, error };
  }
}

// ============================================
// GET LEADERBOARD
// ============================================

export async function getLeaderboard(
  category: "SPENDING" | "BOOKINGS" | "REVIEWS" | "REFERRALS" | "POINTS",
  period: "MONTHLY" | "YEARLY" | "ALL_TIME",
  limit: number = 10,
) {
  try {
    const leaderboard = await prisma.leaderboard.findMany({
      where: { category, period },
      include: {
        user: {
          select: {
            name: true,
            profilePicture: true,
            customerTier: true,
          },
        },
      },
      orderBy: { rank: "asc" },
      take: limit,
    });

    return {
      success: true,
      leaderboard: leaderboard.map((entry) => ({
        rank: entry.rank,
        userId: entry.userId,
        name: entry.user.name,
        profilePicture: entry.user.profilePicture,
        tier: entry.user.customerTier,
        score: entry.score,
      })),
    };
  } catch (error) {
    console.error("Error getting leaderboard:", error);
    return { success: false, error };
  }
}

// ============================================
// GET USER RANK
// ============================================

export async function getUserRank(
  userId: string,
  category: "SPENDING" | "BOOKINGS" | "REVIEWS" | "REFERRALS" | "POINTS",
  period: "MONTHLY" | "YEARLY" | "ALL_TIME",
) {
  try {
    const entry = await prisma.leaderboard.findUnique({
      where: {
        userId_category_period: {
          userId,
          category,
          period,
        },
      },
    });

    if (!entry) {
      return { success: true, rank: null, score: 0 };
    }

    return {
      success: true,
      rank: entry.rank,
      score: entry.score,
    };
  } catch (error) {
    console.error("Error getting user rank:", error);
    return { success: false, error };
  }
}

// ============================================
// SCHEDULED LEADERBOARD UPDATE
// ============================================

export async function updateAllLeaderboards() {
  try {
    const categories: Array<
      "SPENDING" | "BOOKINGS" | "REVIEWS" | "REFERRALS" | "POINTS"
    > = ["SPENDING", "BOOKINGS", "REVIEWS", "REFERRALS", "POINTS"];

    const periods: Array<"MONTHLY" | "YEARLY" | "ALL_TIME"> = [
      "MONTHLY",
      "YEARLY",
      "ALL_TIME",
    ];

    for (const category of categories) {
      for (const period of periods) {
        await updateLeaderboard(category, period);
      }
    }

    return { success: true, message: "All leaderboards updated" };
  } catch (error) {
    console.error("Error updating all leaderboards:", error);
    return { success: false, error };
  }
}
