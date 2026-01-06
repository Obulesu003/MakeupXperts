"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  criteriaType: string;
  criteriaThreshold: number;
  pointsReward: number;
  discountReward?: number;
}

interface UserAchievement {
  id: string;
  unlockedAt: string;
  progress: number;
  isCompleted: boolean;
  achievement: Achievement;
}

interface AchievementsData {
  unlocked: UserAchievement[];
  locked: Achievement[];
  stats: {
    totalUnlocked: number;
    totalAchievements: number;
    completionRate: number;
  };
}

export default function AchievementsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"unlocked" | "locked">("unlocked");
  const [data, setData] = useState<AchievementsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    fetchAchievements();
  }, []);

  const fetchAchievements = async () => {
    try {
      const res = await fetch("/api/customer/achievements");
      const result = await res.json();
      if (result.success) {
        setData(result);
      }
    } catch (error) {
      console.error("Error fetching achievements:", error);
    } finally {
      setLoading(false);
    }
  };

  const checkAchievements = async () => {
    setChecking(true);
    try {
      const res = await fetch("/api/customer/achievements", {
        method: "POST",
      });
      const result = await res.json();
      if (result.success && result.newlyUnlocked?.length > 0) {
        alert(result.message);
        fetchAchievements();
      } else {
        alert("No new achievements unlocked yet. Keep going!");
      }
    } catch (error) {
      console.error("Error checking achievements:", error);
    } finally {
      setChecking(false);
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "MILESTONE":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="6" />
            <circle cx="12" cy="12" r="2" />
          </svg>
        );
      case "SPENDING":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <line x1="2" y1="10" x2="22" y2="10" />
          </svg>
        );
      case "ENGAGEMENT":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
        );
      case "SOCIAL":
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="9" cy="7" r="4" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
            <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          </svg>
        );
      default:
        return (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        );
    }
  };

  const getAchievementIcon = (name: string) => {
    // Return specific icons based on achievement name keywords, or generic category icons
    if (
      name.toLowerCase().includes("booking") ||
      name.toLowerCase().includes("step")
    )
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="16" y1="13" x2="8" y2="13"></line>
          <line x1="16" y1="17" x2="8" y2="17"></line>
          <polyline points="10 9 9 9 8 9"></polyline>
        </svg>
      );
    if (
      name.toLowerCase().includes("spend") ||
      name.toLowerCase().includes("money")
    )
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="16"></line>
          <line x1="8" y1="12" x2="16" y2="12"></line>
        </svg>
      );
    if (name.toLowerCase().includes("review"))
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
        </svg>
      );
    if (
      name.toLowerCase().includes("refer") ||
      name.toLowerCase().includes("friend")
    )
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
          <circle cx="9" cy="7" r="4"></circle>
          <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
          <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
        </svg>
      );

    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="8" r="7"></circle>
        <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
      </svg>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (status === "loading" || loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading achievements...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={styles.errorContainer}>
        <p>Failed to load achievements. Please try again.</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerTitleRow}>
            <div className={styles.headerIcon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                <path d="M4 22h16" />
                <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
              </svg>
            </div>
            <div>
              <h1 className={styles.title}>Achievements</h1>
              <p className={styles.subtitle}>
                Unlock badges and earn rewards for your loyalty
              </p>
            </div>
          </div>
        </div>
        <button
          className={styles.checkButton}
          onClick={checkAchievements}
          disabled={checking}
        >
          {checking ? (
            <>
              <span className={styles.checkingSpinner}></span> Checking...
            </>
          ) : (
            <>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.btnIcon}
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>{" "}
              Check for New
            </>
          )}
        </button>
      </div>

      {/* Progress Card */}
      <div className={styles.progressCard}>
        <div className={styles.cardGlow}></div>
        <div className={styles.progressHeader}>
          <span className={styles.progressLabel}>Your Journey</span>
          <span className={styles.progressValue}>
            {data.stats.totalUnlocked}{" "}
            <span className={styles.progressTotal}>
              / {data.stats.totalAchievements}
            </span>
          </span>
        </div>
        <div className={styles.progressBarContainer}>
          <div className={styles.progressBarBack}>
            <div
              className={styles.progressFill}
              style={{ width: `${data.stats.completionRate || 0}%` }}
            >
              <div className={styles.progressGlow}></div>
            </div>
          </div>
        </div>
        <p className={styles.progressText}>
          {(data.stats.completionRate || 0).toFixed(0)}% Completed
        </p>
      </div>

      {/* Tabs */}
      <div className={styles.tabsContainer}>
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === "unlocked" ? styles.active : ""}`}
            onClick={() => setActiveTab("unlocked")}
          >
            <span className={styles.tabIcon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </span>
            Unlocked ({data.unlocked.length})
          </button>
          <button
            className={`${styles.tab} ${activeTab === "locked" ? styles.active : ""}`}
            onClick={() => setActiveTab("locked")}
          >
            <span className={styles.tabIcon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </span>
            Locked ({data.locked.length})
          </button>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className={styles.achievementsGrid}>
        {activeTab === "unlocked" ? (
          data.unlocked.length > 0 ? (
            data.unlocked.map((ua) => (
              <div
                key={ua.id}
                className={`${styles.achievementCard} ${styles.unlocked}`}
              >
                <div className={styles.cardBorder}></div>
                <div className={styles.achievementIconWrapper}>
                  <div className={styles.achievementIcon}>
                    {getAchievementIcon(ua.achievement.name)}
                  </div>
                </div>
                <div className={styles.achievementContent}>
                  <h3 className={styles.achievementName}>
                    {ua.achievement.name}
                  </h3>
                  <p className={styles.achievementDescription}>
                    {ua.achievement.description}
                  </p>
                  <div className={styles.achievementRewards}>
                    <span className={styles.pointsReward}>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={styles.rewardIcon}
                      >
                        <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                      </svg>
                      +{ua.achievement.pointsReward} pts
                    </span>
                    {ua.achievement.discountReward && (
                      <span className={styles.discountReward}>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className={styles.rewardIcon}
                        >
                          <line x1="19" y1="5" x2="5" y2="19"></line>
                          <circle cx="6.5" cy="6.5" r="2.5"></circle>
                          <circle cx="17.5" cy="17.5" r="2.5"></circle>
                        </svg>
                        +{ua.achievement.discountReward}% off
                      </span>
                    )}
                  </div>
                  <p className={styles.achievementDate}>
                    Unlocked on {formatDate(ua.unlockedAt)}
                  </p>
                </div>
                <div className={styles.unlockedBadge}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </div>
              </div>
            ))
          ) : (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <circle cx="12" cy="12" r="4" />
                  <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                </svg>
              </div>
              <p>No achievements unlocked yet. Start your journey!</p>
            </div>
          )
        ) : (
          data.locked.map((achievement) => (
            <div
              key={achievement.id}
              className={`${styles.achievementCard} ${styles.locked}`}
            >
              <div className={styles.cardBorder}></div>
              <div className={styles.achievementIconWrapper}>
                <div className={styles.achievementIcon}>
                  {getAchievementIcon(achievement.name)}
                </div>
              </div>
              <div className={styles.achievementContent}>
                <h3 className={styles.achievementName}>{achievement.name}</h3>
                <p className={styles.achievementDescription}>
                  {achievement.description}
                </p>
                <div className={styles.achievementRewards}>
                  <span className={styles.pointsReward}>
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={styles.rewardIcon}
                    >
                      <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                    </svg>
                    +{achievement.pointsReward} pts
                  </span>
                  {achievement.discountReward && (
                    <span className={styles.discountReward}>
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={styles.rewardIcon}
                      >
                        <line x1="19" y1="5" x2="5" y2="19"></line>
                        <circle cx="6.5" cy="6.5" r="2.5"></circle>
                        <circle cx="17.5" cy="17.5" r="2.5"></circle>
                      </svg>
                      +{achievement.discountReward}% off
                    </span>
                  )}
                </div>
                <div className={styles.achievementCategory}>
                  {getCategoryIcon(achievement.category)} {achievement.category}
                </div>
              </div>
              <div className={styles.lockedBadge}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect
                    x="3"
                    y="11"
                    width="18"
                    height="11"
                    rx="2"
                    ry="2"
                  ></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
