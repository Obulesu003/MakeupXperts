"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import styles from "./page.module.css";
import Toast from "@/components/Toast";
import { Icons } from "@/components/Icons";
import SkeletonCard from "@/components/SkeletonCard";
import DataTable from "@/components/admin/DataTable";

// Dynamic imports for heavy components
const RevenueChart = dynamic(() => import("@/components/admin/RevenueChart"), {
  loading: () => <div style={{ height: 300, background: "rgba(255,255,255,0.05)", borderRadius: 8, animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }} />,
  ssr: false
});
const BookingsChart = dynamic(() => import("@/components/admin/BookingsChart"), {
  loading: () => <div style={{ height: 300, background: "rgba(255,255,255,0.05)", borderRadius: 8, animation: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite" }} />,
  ssr: false
});
const RecentActivity = dynamic(() => import("@/components/admin/RecentActivity"));
const ApplicationDetailModal = dynamic(() => import("@/components/admin/ApplicationDetailModal"));

// ... (keep mock data if needed for fallback, but main logic uses API)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface AnalyticsData { [key: string]: any }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface ArtistData { id: string; [key: string]: any }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface BookingData { id: string; [key: string]: any }

export default function AdminPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    "overview" | "artists" | "bookings"
  >("overview");
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [pendingArtists, setPendingArtists] = useState<ArtistData[]>([]);
  const [allBookings, setAllBookings] = useState<BookingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [selectedArtist, setSelectedArtist] = useState<ArtistData | null>(null);

  // Mock data removed in favor of real API data

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      // Fetch Analytics
      const analyticsRes = await fetch("/api/admin/analytics");
      const analyticsData = await analyticsRes.json();
      setAnalytics(analyticsData);

      // Fetch Pending Artists
      const artistsRes = await fetch("/api/artists?status=PENDING");
      const artistsData = await artistsRes.json();
      // API returns { artists: [...], pagination: {...} }
      const artists = artistsData.artists || artistsData;
      setPendingArtists(Array.isArray(artists) ? artists : []);

      // Fetch Bookings
      const bookingsRes = await fetch("/api/bookings?all=true");
      const bookingsData = await bookingsRes.json();
      // API may return { bookings: [...] } or array directly
      const bookings = bookingsData.bookings || bookingsData;
      setAllBookings(Array.isArray(bookings) ? bookings : []);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      setPendingArtists([]);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch data once session is ready
  useEffect(() => {
    if (status === "authenticated") {
      fetchDashboardData();
    }
  }, [status, fetchDashboardData]);


  // Client-side redirection removed in favor of Middleware protection
  // effectively preventing redirect loops and flicker.


  const handleApprove = async (id: string) => {
    try {
      const res = await fetch(`/api/artists/manage/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "APPROVED" }),
      });

      if (res.ok) {
        setPendingArtists((prev) => prev.filter((a) => a.id !== id));
        setToastMessage("Artist approved successfully!");
        setToastType("success");
        setShowToast(true);
        fetchDashboardData();
      } else {
        const data = await res.json();
        throw new Error(data.error || "Failed to approve");
      }
    } catch (error: any) {
      console.error("Approval error:", error);
      setToastMessage(error.message || "Failed to approve artist");
      setToastType("error");
      setShowToast(true);
    }
  };

  const handleReject = async (id: string) => {
    if (!confirm("Are you sure you want to reject this artist?")) return;
    try {
      const res = await fetch(`/api/artists/manage/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPendingArtists((prev) => prev.filter((a) => a.id !== id));
        setToastMessage("Artist rejected.");
        setToastType("success");
        setShowToast(true);
      }
    } catch (_error) {
      setToastMessage("Failed to reject");
      setToastType("error");
      setShowToast(true);
    }
  };

  // Skeleton Loading State
  if (loading) {
    return (
      <div className={styles.admin}>
        <aside className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <h2>Admin Panel</h2>
          </div>
          <div className={styles.sidebarNav}>
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                style={{
                  height: 40,
                  margin: "10px 0",
                  background: "#f3f4f6",
                  borderRadius: 8,
                }}
              />
            ))}
          </div>
        </aside>
        <main className={styles.main}>
          <div className={styles.statsGrid}>
            {[1, 2, 3, 4].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className={styles.admin}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h2>Admin Panel</h2>
        </div>
        <nav className={styles.sidebarNav}>
          <button
            className={`${styles.navItem} ${activeTab === "overview" ? styles.active : ""}`}
            onClick={() => setActiveTab("overview")}
          >
            <Icons.Dashboard />
            Overview
          </button>
          <button
            className={`${styles.navItem} ${activeTab === "artists" ? styles.active : ""}`}
            onClick={() => setActiveTab("artists")}
          >
            <Icons.People />
            Artist Approvals
            {pendingArtists.length > 0 && (
              <span className={styles.badge}>{pendingArtists.length}</span>
            )}
          </button>
          <button
            className={`${styles.navItem} ${activeTab === "bookings" ? styles.active : ""}`}
            onClick={() => setActiveTab("bookings")}
          >
            <Icons.Calendar />
            All Bookings
          </button>
          <Link href="/admin/artists" className={styles.navItem}>
            <Icons.Settings />
            Manage All Artists
          </Link>
          <Link href="/admin/customers" className={styles.navItem}>
            <Icons.People />
            Manage Customers
          </Link>
          <Link href="/admin/promos" className={styles.navItem}>
            <Icons.Revenue />
            Promo Codes
          </Link>
          <Link href="/admin/revenue" className={styles.navItem}>
            <Icons.Dashboard />
            Revenue Reports
          </Link>
        </nav>
        <div className={styles.sidebarFooter}>
          <Link href="/" className={styles.backLink}>
            ← Back to Home
          </Link>
        </div>
      </aside>

      <main className={styles.main}>
        {activeTab === "overview" && analytics && (
          <div className={styles.tabContent}>
            <div
              className={styles.pageHeader}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <h1>Platform Overview</h1>
                <p>Monitor your platform performance</p>
              </div>
              <div className={styles.headerControls}>
                <select className={styles.dateSelect}>
                  <option value="7">Last 7 Days</option>
                  <option value="30">Last 30 Days</option>
                  <option value="90">Last 3 Months</option>
                  <option value="365">Last Year</option>
                </select>
                <button className={styles.customDateBtn}>
                  <Icons.Calendar size={16} />
                  <span>Custom</span>
                </button>
              </div>
            </div>

            {/* Stats Grid */}
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statIcon}>
                  <Icons.Dashboard size={40} />
                </div>
                <div className={styles.statContent}>
                  <span className={styles.statValue}>
                    ₹
                    {(analytics?.financials?.totalVolume ?? 0).toLocaleString()}
                  </span>
                  <span className={styles.statLabel}>Gross Volume</span>
                </div>
              </div>

              <div className={`${styles.statCard} ${styles.revenue}`}>
                <div className={styles.statIcon}>
                  <Icons.Revenue size={40} />
                </div>
                <div className={styles.statContent}>
                  <span className={styles.statValue}>
                    ₹
                    {(
                      analytics?.financials?.totalGrossVolume ?? 0
                    ).toLocaleString()}
                  </span>
                  <span className={styles.statLabel}>Total Revenue</span>
                </div>
              </div>

              <div className={`${styles.statCard} ${styles.commission}`}>
                <div className={styles.statIcon}>
                  <Icons.Revenue size={40} />
                </div>
                <div className={styles.statContent}>
                  <span className={styles.statValue}>
                    ₹
                    {(
                      analytics?.financials?.platformRevenue ?? 0
                    ).toLocaleString()}
                  </span>
                  <span className={styles.statLabel}>Commission (20%)</span>
                </div>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statIcon}>
                  <Icons.People size={40} />
                </div>
                <div className={styles.statContent}>
                  <span className={styles.statValue}>
                    {analytics?.users?.artists ?? 0}
                  </span>
                  <span className={styles.statLabel}>Active Artists</span>
                </div>
              </div>
            </div>

            {/* Charts & Activity Grid */}
            <div className={styles.chartsGrid}>
              <div className={styles.chartsColumn}>
                {/* Charts */}
                <div className={styles.chartsRow}>
                  <div className={styles.chartCard}>
                    <h3 className={styles.chartTitle}>Revenue Trend</h3>
                    <RevenueChart data={analytics?.charts?.revenue} />
                  </div>
                  <div className={styles.chartCard}>
                    <h3 className={styles.chartTitle}>Booking Status</h3>
                    <BookingsChart data={analytics?.charts?.bookings} />
                  </div>
                </div>
              </div>

              {/* Recent Activity Feed */}
              <div>
                <RecentActivity activities={analytics?.recentActivity} />
              </div>
            </div>

            <div className={styles.alertCard}>
              <Icons.Alert size={24} />
              <div>
                <strong>
                  {analytics?.users?.pendingApprovals ?? 0} artists
                </strong>{" "}
                awaiting approval
                <button onClick={() => setActiveTab("artists")}>
                  Review Now →
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "artists" && (
          <div className={styles.tabContent}>
            <div className={styles.pageHeader}>
              <h1>Artist Approvals</h1>
              <p>Review and approve new artist applications</p>
            </div>

            <DataTable
              data={pendingArtists}
              searchKey="fullName"
              columns={[
                {
                  key: "fullName",
                  header: "Artist Name",
                  render: (val, item: any) => (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                      }}
                    >
                      <div
                        className={styles.avatar}
                        style={{ width: 32, height: 32, fontSize: 14 }}
                      >
                        {val?.charAt(0)}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{val}</div>
                        <div
                          style={{
                            fontSize: 12,
                            color: "var(--color-white-muted)",
                          }}
                        >
                          {item.city}
                        </div>
                      </div>
                    </div>
                  ),
                },
                {
                  key: "experience",
                  header: "Experience",
                  render: (val) => `${val} years`,
                },
                { key: "serviceType", header: "Type" },
                {
                  key: "status",
                  header: "Status",
                  render: () => (
                    <span className={`${styles.statusBadge} ${styles.pending}`}>
                      Pending
                    </span>
                  ),
                },
              ]}
              actions={(artist: any) => (
                  <div
                    className={styles.artistActions}
                    style={{
                      display: "flex",
                      gap: "8px",
                      justifyContent: "flex-end",
                    }}
                  >
                    <button
                      onClick={() => handleApprove(artist.userId)}
                      title="Approve"
                      style={{
                        padding: "6px",
                        borderRadius: "6px",
                        border: "none",
                        background: "rgba(34, 197, 94, 0.2)",
                        color: "#4ade80",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Icons.Check size={16} />
                    </button>
                    <button
                      onClick={() => handleReject(artist.userId)}
                      title="Reject"
                      style={{
                        padding: "6px",
                        borderRadius: "6px",
                        border: "none",
                        background: "rgba(239, 68, 68, 0.2)",
                        color: "#f87171",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                    <Icons.Close size={16} />
                  </button>
                  <button
                    className={styles.viewBtn}
                    onClick={() => setSelectedArtist(artist)}
                    style={{
                      padding: "6px 12px",
                      border: "1px solid rgba(255,255,255,0.2)",
                      borderRadius: "6px",
                      background: "rgba(255,255,255,0.05)",
                      color: "var(--color-white)",
                      cursor: "pointer",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      whiteSpace: "nowrap",
                    }}
                  >
                    View Application
                  </button>
                </div>
              )}
            />

            <ApplicationDetailModal
              artist={selectedArtist}
              isOpen={!!selectedArtist}
              onClose={() => setSelectedArtist(null)}
              onApprove={(id) => {
                handleApprove(id);
                setSelectedArtist(null);
              }}
              onReject={(id) => {
                handleReject(id);
                setSelectedArtist(null);
              }}
            />
          </div>
        )}

        {activeTab === "bookings" && (
          <div className={styles.tabContent}>
            <div className={styles.pageHeader}>
              <h1>All Bookings</h1>
              <p>Monitor all platform bookings</p>
            </div>

            <DataTable
              data={allBookings}
              searchKey="customer"
              columns={[
                {
                  key: "customer",
                  header: "Customer",
                  render: (val) => (
                    <span style={{ fontWeight: 600 }}>{val}</span>
                  ),
                },
                { key: "artist", header: "Artist" },
                { key: "service", header: "Service" },
                { key: "date", header: "Date" },
                {
                  key: "amount",
                  header: "Amount",
                  render: (val) => `₹${val.toLocaleString()}`,
                },
                {
                  key: "status",
                  header: "Status",
                  render: (val) => (
                    <span
                      className={`${styles.statusBadge} ${styles[val?.toLowerCase()]}`}
                    >
                      {val}
                    </span>
                  ),
                },
              ]}
            />
          </div>
        )}
      </main>

      {showToast && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
