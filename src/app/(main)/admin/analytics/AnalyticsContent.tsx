"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

interface AnalyticsData {
  overview: {
    totalCustomers: number;
    activeCustomers: number;
    totalRevenue: number;
    totalBookings: number;
    avgReputationScore: number;
    avgCustomerValue: number;
  };
  tierDistribution: {
    tier: string;
    count: number;
    percentage: number;
  }[];
  statusDistribution: {
    status: string;
    count: number;
  }[];
  topCustomers: {
    id: string;
    name: string;
    email: string;
    tier: string;
    totalSpent: number;
    totalBookings: number;
    reputationScore: number;
  }[];
  recentAlerts: {
    id: string;
    alertType: string;
    severity: string;
    createdAt: string;
    user: {
      name: string;
      email: string;
    };
  }[];
  monthlyStats: {
    month: string;
    bookings: number;
    revenue: number;
    newCustomers: number;
  }[];
}

const TIER_COLORS: Record<string, string> = {
  BRONZE: "#CD7F32",
  SILVER: "#C0C0C0",
  GOLD: "#FFD700",
  PLATINUM: "#E5E4E2",
  VIP: "#9B59B6",
  PENDING: "#B0B0B0",
  APPROVED: "#4CAF50",
  REJECTED: "#F44336",
  SUSPENDED: "#9E9E9E",
};

export default function AnalyticsContent() {
  const { status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("30");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  const fetchAnalytics = useCallback(async () => {
    try {
      // Use relative URL for client-side fetch, which is safe in a browser
      const res = await fetch(`/api/admin/analytics?period=${period}`);
      const result = await res.json();
      
      // The API returns the analyticsData object directly or wrapped based on route implementation.
      // Checking both common patterns.
      if (result && (result.overview || result.data?.overview)) {
        setData(result.data || result);
      } else {
        console.warn("Analytics API returned unexpected structure:", result);
      }
    } catch (error) {
      console.error("Error fetching analytics:", error);
    } finally {
      setLoading(false);
    }
  }, [period]);

  useEffect(() => {
    if (status === "authenticated") {
      fetchAnalytics();
    }
  }, [status, fetchAnalytics]);

  const formatCurrency = (amount: number) => {
    return `₹${amount?.toLocaleString("en-IN") || 0}`;
  };

  if (status === "loading" || loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading analytics dashboard...</p>
      </div>
    );
  }

  // Helper handling for optional data
  const safeOverview = data?.overview || {
    totalCustomers: 0,
    activeCustomers: 0,
    totalRevenue: 0,
    totalBookings: 0,
    avgReputationScore: 0,
    avgCustomerValue: 0
  };

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>📊 Customer Analytics</h1>
          <p className={styles.subtitle}>
            Insights into customer behavior and loyalty
          </p>
        </div>
        <div className={styles.periodSelector}>
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className={styles.periodSelect}
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last year</option>
          </select>
        </div>
      </div>

      {/* Overview Stats */}
      <div className={styles.overviewGrid}>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>👥</div>
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {safeOverview.totalCustomers.toLocaleString()}
              </span>
              <span className={styles.statLabel}>Total Customers</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>✅</div>
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {safeOverview.activeCustomers.toLocaleString()}
              </span>
              <span className={styles.statLabel}>Active Customers</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>💰</div>
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {formatCurrency(safeOverview.totalRevenue)}
              </span>
              <span className={styles.statLabel}>Total Revenue</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>📅</div>
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {safeOverview.totalBookings.toLocaleString()}
              </span>
              <span className={styles.statLabel}>Total Bookings</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>⭐</div>
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {safeOverview.avgReputationScore.toFixed(0)}/100
              </span>
              <span className={styles.statLabel}>Avg Reputation</span>
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statIcon}>💎</div>
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {formatCurrency(safeOverview.avgCustomerValue)}
              </span>
              <span className={styles.statLabel}>Avg Customer Value</span>
            </div>
          </div>
        </div>

      <div className={styles.chartsRow}>
        {/* Tier Distribution */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>🏅 Tier Distribution</h3>
          <div className={styles.tierBars}>
            {data?.tierDistribution?.map((tier) => (
              <div key={tier.tier} className={styles.tierBar}>
                <div className={styles.tierInfo}>
                  <span className={styles.tierName}>{tier.tier}</span>
                  <span className={styles.tierCount}>{tier.count}</span>
                </div>
                <div className={styles.barContainer}>
                  <div
                    className={styles.barFill}
                    style={{
                      width: `${tier.percentage}%`,
                      backgroundColor: TIER_COLORS[tier.tier] || "#ccc",
                    }}
                  ></div>
                </div>
                <span className={styles.tierPercentage}>
                  {tier.percentage.toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Status Distribution */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>📈 Customer Status</h3>
          <div className={styles.statusGrid}>
            {data?.statusDistribution?.map((status) => (
              <div
                key={status.status}
                className={`${styles.statusItem} ${styles[status.status.toLowerCase()] || ''}`}
              >
                <span className={styles.statusValue}>{status.count}</span>
                <span className={styles.statusLabel}>{status.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={styles.chartsRow}>
        {/* Top Customers */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>🏆 Top Customers</h3>
          <div className={styles.customersList}>
            {data?.topCustomers?.length ? (
              data.topCustomers.map((customer, index) => (
                <div key={customer.id} className={styles.customerItem}>
                  <div className={styles.customerRank}>#{index + 1}</div>
                  <div className={styles.customerInfo}>
                    <span className={styles.customerName}>
                      {customer.name || "Anonymous"}
                    </span>
                    <span className={styles.customerEmail}>{customer.email}</span>
                  </div>
                  <div
                    className={styles.customerTier}
                    style={{ color: TIER_COLORS[customer.tier] || "#333" }}
                  >
                    {customer.tier}
                  </div>
                  <div className={styles.customerStats}>
                    <span>{formatCurrency(customer.totalSpent)}</span>
                    <span>{customer.totalBookings} bookings</span>
                  </div>
                </div>
              ))
            ) : (
                <p className={styles.noData}>No top customers data available</p>
            )}
          </div>
        </div>

        {/* Recent Alerts */}
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>🚨 Recent Alerts</h3>
          <div className={styles.alertsList}>
            {data?.recentAlerts?.length ? (
              data.recentAlerts.map((alert) => (
                <div key={alert.id} className={styles.alertItem}>
                  <span
                    className={`${styles.alertSeverity} ${styles[alert.severity.toLowerCase()]}`}
                  >
                    {alert.severity}
                  </span>
                  <div className={styles.alertContent}>
                    <span className={styles.alertType}>
                      {alert.alertType.replace(/_/g, " ")}
                    </span>
                    <span className={styles.alertUser}>
                      {alert.user.name || alert.user.email}
                    </span>
                  </div>
                  <span className={styles.alertTime}>
                    {new Date(alert.createdAt).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>
              ))
            ) : (
              <p className={styles.noAlerts}>No recent alerts</p>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className={styles.quickActions}>
        <h3>Quick Actions</h3>
        <div className={styles.actionButtons}>
          <button onClick={() => router.push("/admin/reputation")}>
            🛡️ Manage Reputation
          </button>
          <button onClick={() => router.push("/admin/flash-sales")}>
            ⚡ Flash Sales
          </button>
          <button onClick={() => router.push("/admin/campaigns")}>
            🎊 Campaigns
          </button>
        </div>
      </div>
    </div>
  );
}
