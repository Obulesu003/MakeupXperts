"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import Toast from "@/components/Toast";
import { Icons } from "@/components/Icons";
import SkeletonCard from "@/components/SkeletonCard";
import RevenueChart from "@/components/admin/RevenueChart";
import BookingsChart from "@/components/admin/BookingsChart";
import RecentActivity from "@/components/admin/RecentActivity";
import DataTable from "@/components/admin/DataTable";
import ApplicationDetailModal from "@/components/admin/ApplicationDetailModal";

// ... (keep mock data if needed for fallback, but main logic uses API)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface AnalyticsData { [key: string]: any }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface ArtistData { id: string; [key: string]: any }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
interface BookingData { id: string; [key: string]: any }

export default function AdminPage() {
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

  // Mock Data for Development
  const mockPendingArtists = [
    {
      id: "mock-1",
      fullName: "Aisha Sharma",
      city: "Bangalore",
      area: "Indiranagar",
      phone: "+91 98765 43210",
      experience: 5,
      serviceType: "Freelancer",
      status: "PENDING",
      bio: "Professional bridal makeup artist with 5 years of experience. Certified by MAC and specialized in HD and Airbrush makeup. I believe in enhancing natural beauty.",
      bridalHD: 25000,
      partyPackage: 12000,
      aadhaarNumber: "XXXX-XXXX-1234",
      idProofUrl: "https://placehold.co/400x300?text=Aadhaar+Card",
      certificationUrl: "https://placehold.co/400x300?text=MAC+Certificate",
      videoIntroUrl: "https://www.w3schools.com/html/mov_bbb.mp4", // Sample video for testing
      isBackgroundChecked: true,
      socialLinks: JSON.stringify({
        instagram: "https://instagram.com/aishamakeup",
        facebook: "https://facebook.com/aishamakeup",
      }),
    },
    {
      id: "mock-2",
      fullName: "Priya Verma",
      city: "Bangalore",
      area: "Koramangala",
      phone: "+91 99887 76655",
      experience: 8,
      serviceType: "Studio Owner",
      status: "PENDING",
      bio: 'Owner of "Glamour Studio" in Koramangala. We offer a complete range of hair and makeup services. Specialized in South Indian bridal looks.',
      bridalHD: 35000,
      partyPackage: 15000,
      aadhaarNumber: "XXXX-XXXX-5678",
      idProofUrl: "https://placehold.co/400x300?text=ID+Proof",
      certificationUrl: null,
      isBackgroundChecked: false,
      socialLinks: JSON.stringify({
        instagram: "https://instagram.com/priyaglamour",
      }),
    },
    {
      id: "mock-3",
      fullName: "Rohan Mehta",
      city: "Bangalore",
      area: "Jayanagar",
      phone: "+91 88776 65544",
      experience: 3,
      serviceType: "Freelancer",
      status: "PENDING",
      bio: "Passionate self-taught makeup artist maximizing in editorial and fashion shoots. Looking to expand into bridal makeup.",
      bridalHD: 18000,
      partyPackage: 8000,
      socialLinks: null,
    },
  ];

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
      // Combine API data with Mock data
      setPendingArtists([
        ...(Array.isArray(artistsData) ? artistsData : []),
        ...mockPendingArtists,
      ]);

      // Fetch Bookings
      const bookingsRes = await fetch("/api/bookings?all=true");
      const bookingsData = await bookingsRes.json();
      setAllBookings(Array.isArray(bookingsData) ? bookingsData : []);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      // Fallback to purely mock data on error
      setPendingArtists(mockPendingArtists);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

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
        throw new Error("Failed");
      }
    } catch (_error) {
      setToastMessage("Failed to approve artist");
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
                    onClick={() => handleApprove(artist.id)}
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
                    onClick={() => handleReject(artist.id)}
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
