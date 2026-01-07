// Customer Loyalty System Utilities

import { User, CustomerAnalytics } from "@prisma/client";

// ============================================
// TIER CALCULATION
// ============================================

export type CustomerTier = "BRONZE" | "SILVER" | "GOLD" | "PLATINUM" | "VIP";

export function calculateCustomerTier(
  user: User,
  analytics?: CustomerAnalytics | null,
): CustomerTier {
  const { totalBookings, totalSpent, averageRating, reputationScore } = user;

  // Reputation check - must have score >= 70 for any tier benefits
  if (reputationScore < 70) {
    return "BRONZE"; // Default tier with no benefits
  }

  // VIP Tier
  if (
    totalBookings >= 21 &&
    Number(totalSpent) >= 100000 &&
    (averageRating ?? 0) >= 4.8 &&
    reputationScore >= 90
  ) {
    return "VIP";
  }

  // Platinum Tier
  if (
    totalBookings >= 11 &&
    Number(totalSpent) >= 50000 &&
    (averageRating ?? 0) >= 4.7 &&
    reputationScore >= 85
  ) {
    return "PLATINUM";
  }

  // Gold Tier
  if (
    totalBookings >= 6 &&
    Number(totalSpent) >= 25000 &&
    (averageRating ?? 0) >= 4.5 &&
    reputationScore >= 80
  ) {
    return "GOLD";
  }

  // Silver Tier
  if (
    totalBookings >= 3 &&
    Number(totalSpent) >= 10000 &&
    (averageRating ?? 0) >= 4.0 &&
    reputationScore >= 70
  ) {
    return "SILVER";
  }

  // Bronze (Default)
  return "BRONZE";
}

// ============================================
// DISCOUNT ELIGIBILITY
// ============================================

export type CustomerStatus =
  | "ACTIVE"
  | "WARNING"
  | "RESTRICTED"
  | "SUSPENDED"
  | "BANNED";

export function isEligibleForDiscounts(user: User): boolean {
  return (
    user.reputationScore >= 50 &&
    user.customerStatus !== "SUSPENDED" &&
    user.customerStatus !== "BANNED"
  );
}

// ============================================
// REPUTATION SCORE MANAGEMENT
// ============================================

export function calculateReputationChange(eventType: string): number {
  const changes: Record<string, number> = {
    // Positive events
    BOOKING_COMPLETED: 2,
    HIGH_RATING_GIVEN: 3, // 5 stars
    POSITIVE_ARTIST_FEEDBACK: 5,
    LOYALTY_BONUS: 10, // 1 year anniversary

    // Negative events
    LOW_RATING_GIVEN: -5, // < 3 stars
    BOOKING_CANCELLED_LATE: -10, // < 24hrs
    NO_SHOW: -15,
    ARTIST_COMPLAINT: -20,
    PAYMENT_DISPUTE: -25,
    RUDE_BEHAVIOR: -30,
  };

  return changes[eventType] || 0;
}

export function getReputationStatus(score: number): {
  status: string;
  label: string;
  color: string;
} {
  if (score >= 90) {
    return { status: "EXCELLENT", label: "Excellent", color: "#10B981" };
  } else if (score >= 70) {
    return { status: "GOOD", label: "Good", color: "#3B82F6" };
  } else if (score >= 50) {
    return { status: "FAIR", label: "Fair", color: "#F59E0B" };
  } else if (score >= 30) {
    return { status: "POOR", label: "Poor", color: "#EF4444" };
  } else {
    return { status: "CRITICAL", label: "Critical", color: "#DC2626" };
  }
}

// ============================================
// TIER BENEFITS
// ============================================

export interface TierBenefits {
  tier: CustomerTier;
  discountPercentage: number;
  benefits: string[];
  requirements: {
    bookings: string;
    spent: string;
    rating: string;
    reputation: string;
  };
}

export function getTierBenefits(tier: CustomerTier): TierBenefits {
  const benefits: Record<CustomerTier, TierBenefits> = {
    BRONZE: {
      tier: "BRONZE",
      discountPercentage: 5,
      benefits: ["5% discount on 3rd booking"],
      requirements: {
        bookings: "0-2",
        spent: "₹0-9,999",
        rating: "Any",
        reputation: "70+",
      },
    },
    SILVER: {
      tier: "SILVER",
      discountPercentage: 10,
      benefits: ["10% discount on all bookings", "Priority customer support"],
      requirements: {
        bookings: "3-5",
        spent: "₹10,000-24,999",
        rating: "4.0+",
        reputation: "70+",
      },
    },
    GOLD: {
      tier: "GOLD",
      discountPercentage: 15,
      benefits: [
        "15% discount on all bookings",
        "Free trial session",
        "Priority customer support",
      ],
      requirements: {
        bookings: "6-10",
        spent: "₹25,000-49,999",
        rating: "4.5+",
        reputation: "80+",
      },
    },
    PLATINUM: {
      tier: "PLATINUM",
      discountPercentage: 20,
      benefits: [
        "20% discount on all bookings",
        "VIP artist access",
        "Free trial session",
        "Priority customer support",
      ],
      requirements: {
        bookings: "11-20",
        spent: "₹50,000-99,999",
        rating: "4.7+",
        reputation: "85+",
      },
    },
    VIP: {
      tier: "VIP",
      discountPercentage: 25,
      benefits: [
        "25% discount on all bookings",
        "Dedicated account manager",
        "VIP artist access",
        "Free trial sessions",
        "Priority customer support",
        "Exclusive early access",
      ],
      requirements: {
        bookings: "21+",
        spent: "₹100,000+",
        rating: "4.8+",
        reputation: "90+",
      },
    },
  };

  return benefits[tier];
}

// ============================================
// PROGRESS CALCULATION
// ============================================

export function calculateTierProgress(user: User): {
  currentTier: CustomerTier;
  nextTier: CustomerTier | null;
  progress: number; // 0-100
  requirements: {
    bookings: { current: number; required: number; met: boolean };
    spent: { current: number; required: number; met: boolean };
    rating: { current: number; required: number; met: boolean };
    reputation: { current: number; required: number; met: boolean };
  };
} {
  const currentTier = calculateCustomerTier(user);

  const tierOrder: CustomerTier[] = [
    "BRONZE",
    "SILVER",
    "GOLD",
    "PLATINUM",
    "VIP",
  ];
  const currentIndex = tierOrder.indexOf(currentTier);
  const nextTier =
    currentIndex < tierOrder.length - 1 ? tierOrder[currentIndex + 1] : null;

  if (!nextTier) {
    return {
      currentTier,
      nextTier: null,
      progress: 100,
      requirements: {
        bookings: { current: user.totalBookings, required: 21, met: true },
        spent: { current: Number(user.totalSpent), required: 100000, met: true },
        rating: { current: user.averageRating ?? 0, required: 4.8, met: true },
        reputation: { current: user.reputationScore, required: 90, met: true },
      },
    };
  }

  // Define next tier requirements
  const nextTierReqs: Record<CustomerTier, any> = {
    BRONZE: { bookings: 0, spent: 0, rating: 0, reputation: 70 },
    SILVER: { bookings: 3, spent: 10000, rating: 4.0, reputation: 70 },
    GOLD: { bookings: 6, spent: 25000, rating: 4.5, reputation: 80 },
    PLATINUM: { bookings: 11, spent: 50000, rating: 4.7, reputation: 85 },
    VIP: { bookings: 21, spent: 100000, rating: 4.8, reputation: 90 },
  };

  const reqs = nextTierReqs[nextTier];

  const requirements = {
    bookings: {
      current: user.totalBookings,
      required: reqs.bookings,
      met: user.totalBookings >= reqs.bookings,
    },
    spent: {
      current: Number(user.totalSpent),
      required: reqs.spent,
      met: Number(user.totalSpent) >= reqs.spent,
    },
    rating: {
      current: user.averageRating ?? 0,
      required: reqs.rating,
      met: (user.averageRating ?? 0) >= reqs.rating,
    },
    reputation: {
      current: user.reputationScore,
      required: reqs.reputation,
      met: user.reputationScore >= reqs.reputation,
    },
  };

  // Calculate overall progress
  const metCount = Object.values(requirements).filter((r) => r.met).length;
  const progress = (metCount / 4) * 100;

  return {
    currentTier,
    nextTier,
    progress,
    requirements,
  };
}

// ============================================
// DISCOUNT CODE GENERATION
// ============================================

export function generateDiscountCode(prefix: string = "LOYALTY"): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${prefix}${timestamp}${random}`;
}

// ============================================
// REFERRAL CODE GENERATION
// ============================================

export function generateReferralCode(userName: string): string {
  const cleanName = userName
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .substring(0, 4);
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${cleanName}${random}`;
}

// ============================================
// TIER HELPERS
// ============================================

export function getNextTier(currentTier: CustomerTier): CustomerTier | null {
  const tierOrder: CustomerTier[] = [
    "BRONZE",
    "SILVER",
    "GOLD",
    "PLATINUM",
    "VIP",
  ];
  const currentIndex = tierOrder.indexOf(currentTier);
  return currentIndex < tierOrder.length - 1
    ? tierOrder[currentIndex + 1]
    : null;
}

// Simple tier progress calculation (overload for totalSpent and currentTier)
export function calculateSimpleTierProgress(
  totalSpent: number,
  currentTier: CustomerTier,
): number {
  const tierThresholds: Record<CustomerTier, number> = {
    BRONZE: 0,
    SILVER: 10000,
    GOLD: 25000,
    PLATINUM: 50000,
    VIP: 100000,
  };

  const nextTier = getNextTier(currentTier);
  if (!nextTier) return 100;

  const currentThreshold = tierThresholds[currentTier];
  const nextThreshold = tierThresholds[nextTier];
  const range = nextThreshold - currentThreshold;
  const spent = totalSpent - currentThreshold;

  return Math.min(100, Math.max(0, (spent / range) * 100));
}
