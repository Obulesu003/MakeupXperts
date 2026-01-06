"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string;
  profilePicture?: string;
  tier: string;
  score: number;
}

interface LeaderboardData {
  leaderboard: LeaderboardEntry[];
  userRank: {
    rank: number;
    score: number;
  } | null;
  category: string;
  period: string;
}

const CATEGORIES = [
  { id: "SPENDING", label: "Top Spenders", icon: "💰" },
  { id: "BOOKINGS", label: "Most Bookings", icon: "📅" },
  { id: "REVIEWS", label: "Top Reviewers", icon: "⭐" },
  { id: "REFERRALS", label: "Top Referrers", icon: "🤝" },
  { id: "POINTS", label: "Points Leaders", icon: "🎯" },
];

const PERIODS = [
  { id: "MONTHLY", label: "This Month" },
  { id: "YEARLY", label: "This Year" },
  { id: "ALL_TIME", label: "All Time" },
];

const TIER_COLORS: Record<string, string> = {
  BRONZE: "#CD7F32",
  SILVER: "#C0C0C0",
  GOLD: "#FFD700",
  PLATINUM: "#E5E4E2",
  VIP: "#9B59B6",
};

const TIER_ICONS: Record<string, string> = {
  BRONZE: "🥉",
  SILVER: "🥈",
  GOLD: "🥇",
  PLATINUM: "💎",
  VIP: "👑",
};

export default function LeaderboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [category, setCategory] = useState("SPENDING");
  const [period, setPeriod] = useState("MONTHLY");
  const [data, setData] = useState<LeaderboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    fetchLeaderboard();
  }, [category, period]);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/customer/leaderboard/${category}?period=${period}&limit=10`,
      );
      const result = await res.json();
      if (result.success) {
        setData(result);
      }
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatScore = (score: number, cat: string) => {
    if (cat === "SPENDING") {
      return `₹${score.toLocaleString("en-IN")}`;
    }
    return score.toLocaleString("en-IN");
  };

  const getRankBadge = (rank: number) => {
    switch (rank) {
      case 1:
        return "🥇";
      case 2:
        return "🥈";
      case 3:
        return "🥉";
      default:
        return `#${rank}`;
    }
  };

  if (status === "loading") {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading leaderboard...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>🏆 Leaderboard</h1>
        <p className={styles.subtitle}>
          See how you rank among our top customers
        </p>
      </div>

      {/* Category Tabs */}
      <div className={styles.categoryTabs}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            className={`${styles.categoryTab} ${category === cat.id ? styles.active : ""}`}
            onClick={() => setCategory(cat.id)}
          >
            <span className={styles.categoryIcon}>{cat.icon}</span>
            <span className={styles.categoryLabel}>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Period Selector */}
      <div className={styles.periodSelector}>
        {PERIODS.map((p) => (
          <button
            key={p.id}
            className={`${styles.periodButton} ${period === p.id ? styles.active : ""}`}
            onClick={() => setPeriod(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Your Rank Card */}
      {data?.userRank && (
        <div className={styles.yourRankCard}>
          <div className={styles.yourRankLabel}>Your Rank</div>
          <div className={styles.yourRankContent}>
            <span className={styles.yourRankNumber}>#{data.userRank.rank}</span>
            <span className={styles.yourRankScore}>
              {formatScore(data.userRank.score, category)}
            </span>
          </div>
        </div>
      )}

      {/* Leaderboard Table */}
      <div className={styles.leaderboardContainer}>
        {loading ? (
          <div className={styles.loadingState}>
            <div className={styles.spinner}></div>
            <p>Loading rankings...</p>
          </div>
        ) : data?.leaderboard && data.leaderboard.length > 0 ? (
          <div className={styles.leaderboardList}>
            {data.leaderboard.map((entry, index) => (
              <div
                key={entry.userId}
                className={`${styles.leaderboardEntry} ${index < 3 ? styles.topThree : ""}`}
              >
                <div className={styles.rank}>
                  {index < 3 ? (
                    <span className={styles.rankBadge}>
                      {getRankBadge(entry.rank)}
                    </span>
                  ) : (
                    <span className={styles.rankNumber}>#{entry.rank}</span>
                  )}
                </div>
                <div className={styles.userInfo}>
                  <div className={styles.avatar}>
                    {entry.profilePicture ? (
                      <img
                        src={entry.profilePicture}
                        alt={entry.name || "User"}
                      />
                    ) : (
                      <span>{(entry.name || "U").charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                  <div className={styles.userDetails}>
                    <span className={styles.userName}>
                      {entry.name || "Anonymous"}
                    </span>
                    <span
                      className={styles.userTier}
                      style={{ color: TIER_COLORS[entry.tier] }}
                    >
                      {TIER_ICONS[entry.tier]} {entry.tier}
                    </span>
                  </div>
                </div>
                <div className={styles.score}>
                  {formatScore(entry.score, category)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <p>No rankings available for this period.</p>
          </div>
        )}
      </div>
    </div>
  );
}
