"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./page.module.css";

interface DashboardData {
  overview: {
    totalSpent: { amount: number; trend: number; progressToNextTier: number };
    activeBookings: { count: number; nextBooking: any };
    loyaltyPoints: { balance: number; expiringSoon: number };
    reputation: { score: number; status: string; tier: string };
  };
  loyaltyStatus: {
    currentTier: string;
    tierBenefits: any;
    progress: any;
    activeDiscounts: any[];
  };
  user: {
    name: string;
    email: string;
  };
  bookings: any[];
}

export default function CustomerDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [animatedProgress, setAnimatedProgress] = useState(0);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      fetchDashboardData();
    }
  }, [status, router]);

  useEffect(() => {
    if (dashboardData) {
      // Animate progress after data loads
      setTimeout(() => {
        setAnimatedProgress(dashboardData.loyaltyStatus.progress.progress || 0);
      }, 300);
    }
  }, [dashboardData]);

  const fetchDashboardData = async () => {
    try {
      const [overviewRes, bookingsRes] = await Promise.all([
        fetch("/api/customer/dashboard/overview"),
        fetch("/api/customer/dashboard/bookings?limit=5"),
      ]);

      if (overviewRes.ok && bookingsRes.ok) {
        const overviewData = await overviewRes.json();
        const bookingsData = await bookingsRes.json();

        setDashboardData({
          ...overviewData,
          bookings: bookingsData.bookings || [],
        });
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTierColor = (tier: string) => {
    const colors: Record<string, string> = {
      BRONZE: "#CD7F32",
      SILVER: "#C0C0C0",
      GOLD: "#FFD700",
      PLATINUM: "#E5E4E2",
      VIP: "#9B59B6",
    };
    return colors[tier] || "#C9A962";
  };

  const getReputationColor = (score: number) => {
    if (score >= 90) return "#10B981";
    if (score >= 70) return "#3B82F6";
    if (score >= 50) return "#F59E0B";
    if (score >= 30) return "#EF4444";
    return "#DC2626";
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading || !dashboardData) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>
          <div className={styles.loadingSpinner}></div>
          <span className={styles.loadingText}>Loading your dashboard...</span>
        </div>
      </div>
    );
  }

  const { overview, loyaltyStatus, user, bookings } = dashboardData;
  const progressOffset = 440 - (440 * animatedProgress) / 100;

  // Map real bookings to activity items
  const activities = bookings.slice(0, 5).map((booking: any) => {
    let icon, title, desc;

    // Status-based Icon & Title
    switch (booking.status) {
      case "CONFIRMED":
        icon = (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        );
        title = "Booking Confirmed";
        break;
      case "COMPLETED":
        icon = (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22 4 12 14.01 9 11.01" />
          </svg>
        );
        title = "Service Completed";
        break;
      case "CANCELLED":
        icon = (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        );
        title = "Booking Cancelled";
        break;
      default:
        icon = (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        );
        title = "Booking Pending";
    }

    // Description & Time
    desc = `${booking.serviceType} with ${booking.artist.fullName}`;
    const date = new Date(booking.eventDate || booking.createdAt);

    return {
      icon,
      title,
      desc,
      time: date.toLocaleDateString("en-IN", {
        month: "short",
        day: "numeric",
      }),
      status: booking.status,
      id: booking.id,
      paymentStatus: booking.paymentStatus,
    };
  });

  return (
    <div className={styles.container}>
      <div className={styles.dashboardContent}>
        {/* Welcome Banner */}
        <div className={styles.welcomeBanner}>
          <div className={styles.welcomeContent}>
            <h1>
              Welcome back, <span>{user.name?.split(" ")[0] || "Guest"}</span>!
            </h1>
            <p className={styles.welcomeSubtitle}>
              Here&apos;s your personalized beauty journey overview
            </p>
            <div className={styles.welcomeStats}>
              <div className={styles.welcomeStat}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ width: 16, height: 16 }}
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v12M6 12h12" />
                </svg>{" "}
                <span>{overview.loyaltyPoints.balance}</span> Points Available
              </div>
              <div className={styles.welcomeStat}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ width: 16, height: 16 }}
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>{" "}
                <span>{overview.activeBookings.count}</span> Active Booking
                {overview.activeBookings.count !== 1 ? "s" : ""}
              </div>
            </div>
          </div>
          <div
            className={styles.tierBadge}
            style={{ borderColor: getTierColor(overview.reputation.tier) }}
          >
            <svg
              className={styles.tierIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
            </svg>
            <span
              className={styles.tierName}
              style={{ color: getTierColor(overview.reputation.tier) }}
            >
              {overview.reputation.tier}
            </span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className={styles.statsGrid}>
          {/* Total Spent */}
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <div className={styles.statIcon}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
                </svg>
              </div>
              <span className={styles.statLabel}>Total Spent</span>
            </div>
            <div className={styles.statValue}>
              {formatCurrency(overview.totalSpent.amount)}
            </div>
            <div
              className={`${styles.statTrend} ${overview.totalSpent.trend >= 0 ? styles.trendUp : styles.trendDown}`}
            >
              {overview.totalSpent.trend >= 0 ? "↑" : "↓"}{" "}
              {Math.abs(overview.totalSpent.trend * 100).toFixed(1)}% vs last
              month
            </div>
            <div className={styles.statProgress}>
              <div className={styles.progressBar}>
                <div
                  className={styles.progressFill}
                  style={{
                    width: `${overview.totalSpent.progressToNextTier}%`,
                  }}
                />
              </div>
              <span className={styles.progressLabel}>
                {overview.totalSpent.progressToNextTier.toFixed(0)}% to next
                tier
              </span>
            </div>
          </div>

          {/* Active Bookings */}
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <div className={styles.statIcon}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
              </div>
              <span className={styles.statLabel}>Active Bookings</span>
            </div>
            <div className={styles.statValue}>
              {overview.activeBookings.count}
            </div>
            {overview.activeBookings.nextBooking && (
              <div className={styles.statFooter}>
                Next:{" "}
                {new Date(
                  overview.activeBookings.nextBooking.eventDate,
                ).toLocaleDateString("en-IN", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </div>
            )}
          </div>

          {/* Loyalty Points */}
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <div className={styles.statIcon}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v12M6 12h12" />
                </svg>
              </div>
              <span className={styles.statLabel}>Loyalty Points</span>
            </div>
            <div className={styles.statValue}>
              {overview.loyaltyPoints.balance.toLocaleString()}
            </div>
            {overview.loyaltyPoints.expiringSoon > 0 && (
              <div className={styles.statFooter}>
                <span className={`${styles.statBadge} ${styles.warning}`}>
                  ⚠️ {overview.loyaltyPoints.expiringSoon} expiring soon
                </span>
              </div>
            )}
          </div>

          {/* Reputation Score */}
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <div className={styles.statIcon}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
              </div>
              <span className={styles.statLabel}>Reputation Score</span>
            </div>
            <div
              className={styles.statValue}
              style={{ color: getReputationColor(overview.reputation.score) }}
            >
              {overview.reputation.score}/100
            </div>
            <div className={styles.statFooter}>
              <span className={styles.statBadge}>
                {overview.reputation.status}
              </span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className={styles.mainGrid}>
          {/* Tier Progress Card */}
          <div className={styles.tierProgressCard}>
            <h2 className={styles.sectionTitle}>Your Loyalty Journey</h2>
            <div className={styles.tierProgressContent}>
              {/* Radial Progress */}
              <div className={styles.radialProgress}>
                <svg viewBox="0 0 150 150">
                  <defs>
                    <linearGradient
                      id="goldGradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="0%"
                    >
                      <stop offset="0%" stopColor="#C9A962" />
                      <stop offset="50%" stopColor="#D4B978" />
                      <stop offset="100%" stopColor="#C9A962" />
                    </linearGradient>
                  </defs>
                  <circle className={styles.radialBg} cx="75" cy="75" r="70" />
                  <circle
                    className={styles.radialFill}
                    cx="75"
                    cy="75"
                    r="70"
                    style={{ strokeDashoffset: progressOffset }}
                  />
                </svg>
                <div className={styles.radialCenter}>
                  <span className={styles.radialPercent}>
                    {animatedProgress.toFixed(0)}%
                  </span>
                  <span className={styles.radialLabel}>Complete</span>
                </div>
              </div>

              {/* Tier Details */}
              <div className={styles.tierDetails}>
                <div className={styles.currentTierDisplay}>
                  <svg
                    className={styles.tierIconLarge}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
                  </svg>
                  <div className={styles.tierTextInfo}>
                    <h3>{loyaltyStatus.currentTier}</h3>
                    <p>
                      {loyaltyStatus.progress.nextTier
                        ? `${loyaltyStatus.progress.spentToNextTier?.toLocaleString() || 0} more to ${loyaltyStatus.progress.nextTier}`
                        : "You&apos;ve reached the top tier!"}
                    </p>
                  </div>
                </div>

                <div className={styles.tierBenefits}>
                  <h4>Your Benefits</h4>
                  <ul className={styles.benefitsList}>
                    {loyaltyStatus.tierBenefits.benefits
                      .slice(0, 4)
                      .map((benefit: string, index: number) => (
                        <li key={index} className={styles.benefitItem}>
                          <svg
                            className={styles.benefitCheck}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ width: 16, height: 16 }}
                          >
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          {benefit}
                        </li>
                      ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className={styles.quickActionsCard}>
            <h2 className={styles.sectionTitle}>Quick Actions</h2>
            <div className={styles.quickActionsGrid}>
              <Link href="/artists" className={styles.quickAction}>
                <div className={styles.quickActionIcon}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <span className={styles.quickActionLabel}>Book Artist</span>
              </Link>
              <Link href="/customer/marketplace" className={styles.quickAction}>
                <div className={styles.quickActionIcon}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                    <path d="M3 6h18" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                </div>
                <span className={styles.quickActionLabel}>Marketplace</span>
              </Link>
              <Link
                href="/customer/achievements"
                className={styles.quickAction}
              >
                <div className={styles.quickActionIcon}>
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
                    <path d="M14 14.66V17c0 .55.47.98.98 1.21C16.15 18.75 17 20.24 17 22" />
                    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                  </svg>
                </div>
                <span className={styles.quickActionLabel}>Achievements</span>
              </Link>
              <Link href="/customer/referrals" className={styles.quickAction}>
                <div className={styles.quickActionIcon}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8" />
                    <path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 0C1.46 6.7 1.33 10.28 4 13l8 8 8-8c2.67-2.72 2.54-6.3.42-8.42z" />
                  </svg>
                </div>
                <span className={styles.quickActionLabel}>Refer Friends</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className={styles.activitySection}>
          <h2 className={styles.sectionTitle}>Recent Activity</h2>
          <div className={styles.activityList}>
            {activities.map((activity, index) => (
              <div key={index} className={styles.activityItem}>
                <div className={styles.activityIcon}>{activity.icon}</div>
                <div className={styles.activityContent}>
                  <h4 className={styles.activityTitle}>{activity.title}</h4>
                  <p className={styles.activityDesc}>{activity.desc}</p>
                </div>
                <span className={styles.activityTime}>{activity.time}</span>
                {/* Invoice Link */}
                {(activity.status === "COMPLETED" ||
                  activity.paymentStatus === "PAID") && (
                  <Link
                    href={`/customer/bookings/${activity.id}/invoice`}
                    style={{
                      marginLeft: "auto",
                      fontSize: "0.8rem",
                      color: "#666",
                      textDecoration: "underline",
                    }}
                  >
                    📄 Invoice
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Active Offers */}
        {loyaltyStatus.activeDiscounts.length > 0 && (
          <div className={styles.offersSection}>
            <h2 className={styles.sectionTitle}>Your Exclusive Offers</h2>
            <div className={styles.offersGrid}>
              {loyaltyStatus.activeDiscounts.map((discount: any) => (
                <div key={discount.code} className={styles.offerCard}>
                  <span className={styles.offerBadge}>Exclusive</span>
                  <div className={styles.offerCode}>{discount.code}</div>
                  <div className={styles.offerValue}>
                    {discount.discountType === "PERCENTAGE"
                      ? `${discount.discountValue}% OFF`
                      : `₹${discount.discountValue} OFF`}
                  </div>
                  <div className={styles.offerDetails}>
                    <span>{discount.reason}</span>
                    <span className={styles.offerExpiry}>
                      Expires:{" "}
                      {new Date(discount.validUntil).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
