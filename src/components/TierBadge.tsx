"use client";

import React from "react";
import styles from "./TierBadge.module.css";

interface TierBadgeProps {
  tier: string;
  size?: "small" | "medium" | "large";
  showLabel?: boolean;
  animated?: boolean;
}

const TIER_CONFIG: Record<
  string,
  {
    icon: string;
    color: string;
    gradient: string;
    label: string;
  }
> = {
  BRONZE: {
    icon: "🥉",
    color: "#CD7F32",
    gradient: "linear-gradient(135deg, #CD7F32, #8B4513)",
    label: "Bronze",
  },
  SILVER: {
    icon: "🥈",
    color: "#C0C0C0",
    gradient: "linear-gradient(135deg, #E8E8E8, #A8A8A8)",
    label: "Silver",
  },
  GOLD: {
    icon: "🥇",
    color: "#FFD700",
    gradient: "linear-gradient(135deg, #FFD700, #FFA500)",
    label: "Gold",
  },
  PLATINUM: {
    icon: "💎",
    color: "#E5E4E2",
    gradient: "linear-gradient(135deg, #E5E4E2, #BCC6CC)",
    label: "Platinum",
  },
  VIP: {
    icon: "👑",
    color: "#9B59B6",
    gradient: "linear-gradient(135deg, #9B59B6, #8E44AD)",
    label: "VIP",
  },
};

export default function TierBadge({
  tier,
  size = "medium",
  showLabel = true,
  animated = false,
}: TierBadgeProps) {
  const config = TIER_CONFIG[tier] || TIER_CONFIG.BRONZE;

  return (
    <div
      className={`${styles.badge} ${styles[size]} ${animated ? styles.animated : ""}`}
      style={{ background: config.gradient }}
    >
      <span className={styles.icon}>{config.icon}</span>
      {showLabel && <span className={styles.label}>{config.label}</span>}
    </div>
  );
}

// Smaller inline version
export function TierBadgeInline({ tier }: { tier: string }) {
  const config = TIER_CONFIG[tier] || TIER_CONFIG.BRONZE;
  return (
    <span
      className={styles.inlineBadge}
      style={{ backgroundColor: config.color }}
    >
      {config.icon} {config.label}
    </span>
  );
}

// Progress indicator towards next tier
interface TierProgressProps {
  currentTier: string;
  progress: number; // 0-100
  nextTier?: string;
}

export function TierProgress({
  currentTier,
  progress,
  nextTier,
}: TierProgressProps) {
  const currentConfig = TIER_CONFIG[currentTier] || TIER_CONFIG.BRONZE;
  const nextConfig = nextTier ? TIER_CONFIG[nextTier] : null;

  return (
    <div className={styles.progressContainer}>
      <div className={styles.progressHeader}>
        <span className={styles.currentTierLabel}>
          {currentConfig.icon} {currentConfig.label}
        </span>
        {nextConfig && (
          <span className={styles.nextTierLabel}>
            → {nextConfig.icon} {nextConfig.label}
          </span>
        )}
      </div>
      <div className={styles.progressBar}>
        <div
          className={styles.progressFill}
          style={{
            width: `${Math.min(progress, 100)}%`,
            background: currentConfig.gradient,
          }}
        />
      </div>
      <div className={styles.progressText}>
        {progress >= 100 ? (
          <span>Ready for upgrade! 🎉</span>
        ) : (
          <span>
            {progress.toFixed(0)}% to {nextConfig?.label || "next tier"}
          </span>
        )}
      </div>
    </div>
  );
}
