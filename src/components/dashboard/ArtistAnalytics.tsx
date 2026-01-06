"use client";

import { useState, useEffect } from "react";
import styles from "./ArtistAnalytics.module.css";
import { Icons } from "@/components/Icons";

export default function ArtistAnalytics() {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    "overview" | "financials" | "insights"
  >("overview");

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await fetch("/api/artist/analytics");
      if (res.ok) {
        setAnalytics(await res.json());
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        <div
          style={{
            width: 24,
            height: 24,
            border: "2px solid #333",
            borderTopColor: "#d4af37",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
            margin: "0 auto 1rem",
          }}
        ></div>
        Loading deep analytics...
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (!analytics) {
    return <div className={styles.error}>Unable to load analytics data.</div>;
  }

  const maxBookings = analytics.monthlyTrend
    ? Math.max(...analytics.monthlyTrend.map((m: any) => m.count), 1)
    : 1;

  // Helper for simple Donut Chart
  const RevenueDonut = () => {
    // Calculate total for percentages
    const total = analytics.revenueByService.reduce(
      (a: any, b: any) => a + b.value,
      0,
    );
    let cumulativePercent = 0;

    if (total === 0)
      return <div className={styles.noData}>No revenue data</div>;

    return (
      <div className={styles.donutContainer}>
        <svg viewBox="0 0 100 100" className={styles.donutSvg}>
          {analytics.revenueByService.map((item: any, i: number) => {
            const percent = item.value / total;
            const dashArray = `${percent * 100} ${100 - percent * 100}`;
            const offset = 25 - cumulativePercent * 100;
            cumulativePercent += percent;
            return (
              <circle
                key={i}
                cx="50"
                cy="50"
                r="40"
                stroke={["#d4af37", "#fcd34d", "#78350f", "#fff"][i % 4]}
                strokeWidth="15"
                fill="none"
                strokeDasharray={dashArray}
                strokeDashoffset={offset}
              />
            );
          })}
        </svg>
        <div className={styles.donutLegend}>
          {analytics.revenueByService.map((item: any, i: number) => (
            <div key={i} className={styles.legendItem}>
              <span
                className={styles.legendDot}
                style={{
                  background: ["#d4af37", "#fcd34d", "#78350f", "#fff"][i % 4],
                }}
              ></span>
              <span>{item.name}</span>
              <span className={styles.legendValue}>
                {((item.value / total) * 100).toFixed(0)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      {/* Analytics Navigation */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === "overview" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </button>
        <button
          className={`${styles.tab} ${activeTab === "financials" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("financials")}
        >
          Financials
        </button>
        <button
          className={`${styles.tab} ${activeTab === "insights" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("insights")}
        >
          Insights & Growth
        </button>
      </div>

      {activeTab === "overview" && (
        <div className={styles.statsGrid}>
          <div className={styles.earningsCard}>
            <div className={styles.earningsContent}>
              <div className={styles.earningsHeader}>
                <h3>
                  <Icons.Wallet size={18} />
                  Total Revenue
                </h3>
                {analytics.featured && (
                  <span className={styles.featuredBadge}>
                    <Icons.Star size={12} fill="currentColor" /> Featured
                  </span>
                )}
              </div>
              <div className={styles.earningsAmount}>
                ₹{analytics.totalEarnings?.toLocaleString() || 0}
              </div>
              <div className={styles.earningsPeriod}>
                Lifetime earnings from {analytics.completedBookings} completed
                bookings
              </div>
            </div>

            {analytics.monthlyTrend && analytics.monthlyTrend.length > 0 && (
              <div className={styles.chartContainer}>
                {analytics.monthlyTrend.map((month: any, i: number) => {
                  const height = (month.count / maxBookings) * 100;
                  return (
                    <div
                      key={i}
                      className={styles.chartBar}
                      style={{ height: `${Math.max(height, 5)}%` }}
                      title={`${month.count} bookings`}
                    >
                      <span className={styles.chartLabel}>{month.month}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <Icons.TrendingUp size={24} />
            </div>
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                ₹{analytics.avgBookingValue?.toLocaleString() || 0}
              </span>
              <span className={styles.statLabel}>Avg Booking Value</span>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <Icons.CheckCircle size={24} />
            </div>
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {analytics.completionRate || 100}%
              </span>
              <span className={styles.statLabel}>Completion Rate</span>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <Icons.View size={24} />
            </div>
            <div className={styles.statContent}>
              <span className={styles.statValue}>{analytics.profileViews}</span>
              <span className={styles.statLabel}>Total Views</span>
            </div>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statIcon}>
              <Icons.Star size={24} />
            </div>
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {analytics.averageRating?.toFixed(1) || "N/A"}
              </span>
              <span className={styles.statLabel}>
                Rating ({analytics.totalReviews})
              </span>
            </div>
          </div>
        </div>
      )}

      {activeTab === "financials" && (
        <div className={styles.financialsGrid}>
          <div
            className={styles.chartCard}
            style={{ gridColumn: "1 / span 1" }}
          >
            <h3>Revenue Share by Service</h3>
            <RevenueDonut />
          </div>
          <div className={styles.insightCard}>
            <h3>Top Earning Services</h3>
            {analytics.revenueByService.map((s: any, i: number) => (
              <div key={i} className={styles.topItem}>
                <span>
                  {i + 1}. {s.name}
                </span>
                <strong>₹{s.value.toLocaleString()}</strong>
              </div>
            ))}
            <div className={styles.insightTip}>
              <Icons.TrendingUp size={16} />
              <p>
                Tip: Promote your{" "}
                <strong>{analytics.revenueByService[0]?.name}</strong> services
                more to maximize revenue.
              </p>
            </div>
          </div>
        </div>
      )}

      {activeTab === "insights" && (
        <div className={styles.insightsGrid}>
          {/* Funnel */}
          <div className={styles.funnelCard}>
            <h3>Conversion Funnel</h3>
            <div className={styles.funnelRow}>
              <span>Profile Views</span>
              <div className={styles.funnelBar}>
                <div style={{ width: "100%" }}></div>
              </div>
              <span>{analytics.profileViews}</span>
            </div>
            <div className={styles.funnelRow}>
              <span>Inquiries</span>
              <div className={styles.funnelBar}>
                <div
                  style={{
                    width: `${(analytics.inquiryCount / (analytics.profileViews || 1)) * 100}%`,
                  }}
                ></div>
              </div>
              <span>{analytics.inquiryCount}</span>
            </div>
            <div className={styles.funnelRow}>
              <span>Bookings</span>
              <div className={styles.funnelBar}>
                <div
                  style={{
                    width: `${(analytics.totalBookings / (analytics.profileViews || 1)) * 100}%`,
                    background: "#d4af37",
                  }}
                ></div>
              </div>
              <span>{analytics.totalBookings}</span>
            </div>
          </div>

          {/* Metrics */}
          <div className={styles.metricRow}>
            <div className={styles.miniMetric}>
              <h3>Avg Lead Time</h3>
              <div className={styles.bigNum}>
                {analytics.avgLeadTime || 0} days
              </div>
              <p>Advance Booking</p>
            </div>
            <div className={styles.miniMetric}>
              <h3>Return Clients</h3>
              <div className={styles.bigNum}>
                {analytics.returningRate || 0}%
              </div>
              <p>Loyalty Rate</p>
            </div>
            <div className={styles.miniMetric}>
              <h3>Avg Rating</h3>
              <div className={styles.bigNum}>
                {analytics.averageRating?.toFixed(1)}
              </div>
              <p>Based on {analytics.totalReviews} reviews</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
