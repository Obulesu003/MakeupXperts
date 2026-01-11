"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import styles from "./page.module.css";
import Toast from "@/components/Toast";
import { Icons } from "@/components/Icons";
import SkeletonCard from "@/components/SkeletonCard";

// Dynamic imports for tab components
const ArtistSettings = dynamic(() => import("@/components/dashboard/ArtistSettings"));
const AvailabilityManager = dynamic(() => import("@/components/dashboard/AvailabilityManager"));
const ArtistAnalytics = dynamic(() => import("@/components/dashboard/ArtistAnalytics"));
const ArtistEarnings = dynamic(() => import("@/components/dashboard/ArtistEarnings"));
const ShareableProfile = dynamic(() => import("@/components/dashboard/ShareableProfile"));
const PortfolioManager = dynamic(() => import("@/components/PortfolioManager"));
const PortfolioGallery = dynamic(() => import("@/components/PortfolioGallery"));
const ArtistRewards = dynamic(() => import("@/components/dashboard/ArtistRewards"));
const ArtistFollowers = dynamic(() => import("@/components/dashboard/ArtistFollowers"));

// Status badges
const statusColors: Record<string, string> = {
  PENDING: "#fbbf24",
  CONFIRMED: "#3b82f6",
  IN_PROGRESS: "#8b5cf6",
  COMPLETED: "#22c55e",
  CANCELLED: "#ef4444",
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<
    | "bookings"
    | "availability"
    | "settings"
    | "earnings"
    | "analytics"
    | "share"
    | "portfolio"
    | "community"
    | "rewards"
  >("bookings");
  const [bookings, setBookings] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [earnings, setEarnings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [loadingBookingId, setLoadingBookingId] = useState<string | null>(null);

  const [portfolioItems, setPortfolioItems] = useState<any[]>([]);
  const [artistId, setArtistId] = useState<string | null>(null);
  const [services, setServices] = useState<string[]>([]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  // Sync tab with URL
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (
      tab &&
      [
        "bookings",
        "availability",
        "settings",
        "earnings",
        "analytics",
        "share",
        "portfolio",
        "community",
        "rewards",
      ].includes(tab)
    ) {
      setActiveTab(tab as any);
    }
  }, [searchParams]);

  const handleTabChange = (tab: string) => {
    setActiveTab(tab as any);
    router.push(`?tab=${tab}`, { scroll: false });
  };

  // Removed MOCK_BOOKINGS to prevent data pollution in Dashboard

  const fetchBookings = async () => {
    try {
      const response = await fetch(`/api/bookings?page=${page}&limit=10`);
      if (response.ok) {
        const data = await response.json();
        setBookings(data.bookings || []);
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages);
        }
      } else {
        setBookings([]);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      setBookings([]);
    }
  };

  const fetchEarnings = async () => {
    try {
      const response = await fetch("/api/earnings");
      if (response.ok) {
        setEarnings((await response.json()).summary);
      }
    } catch (error) {
      console.error("Error fetching earnings:", error);
    }
  };

  const fetchPortfolio = async (id: string) => {
    try {
      const response = await fetch(`/api/artists/${id}/portfolio`);
      if (response.ok) {
        setPortfolioItems(await response.json());
      }
    } catch (error) {
      console.error("Error fetching portfolio:", error);
    }
  };

  // Fetch bookings whenever page changes
  useEffect(() => {
    if (activeTab === "bookings") {
      fetchBookings();
    }
  }, [page, activeTab]);

  // Initial Data Load
  useEffect(() => {
    const fetchData = async () => {
      // Only fetch if authenticated as artist
      if (status === "unauthenticated") {
        setLoading(false);
        router.push("/login");
        return;
      }

      if (status !== "authenticated" || (session?.user as any)?.role !== "ARTIST") {
        return;
      }

      await Promise.all([fetchBookings(), fetchEarnings()]);

      // Fetch profile to get artist ID
      try {
        const profileRes = await fetch("/api/artist/profile");
        if (profileRes.ok) {
          const profile = await profileRes.json();
          if (profile.id) {
            setArtistId(profile.id);
            setServices(profile.expertise || []);
            // Fetch portfolio using the ID
            await fetchPortfolio(profile.id);
          }
        }
      } catch (e) {
        console.error("Error fetching profile", e);
      }

      setLoading(false);
    };

  // Client-side redirection removed in favor of Middleware protection
  
    // Only fetch if authenticated as artist (middleware ensures this, but good to check role for data)
    if (status === "authenticated" && (session?.user as any)?.role === "ARTIST") {
       fetchData();
    }
  }, [status, session, router]);

  const handleCancel = async (bookingId: string) => {
    if (
      !confirm(
        "Are you sure you want to cancel this booking? This will notify the customer.",
      )
    )
      return;

    setLoadingBookingId(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });

      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId ? { ...b, status: "CANCELLED" } : b,
          ),
        );
        setToastMessage("Booking cancelled successfully");
        setToastType("success");
        setShowToast(true);
      } else {
        throw new Error("Failed to cancel");
      }
    } catch (error) {
      setToastMessage("Error cancelling booking");
      setToastType("error");
      setShowToast(true);
    } finally {
      setLoadingBookingId(null);
    }
  };

  const handleAccept = async (bookingId: string) => {
    setLoadingBookingId(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CONFIRMED" }),
      });
      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId ? { ...b, status: "CONFIRMED" } : b,
          ),
        );
        fetchBookings(); // Refresh to get updates
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingBookingId(null);
    }
  };

  if (loading) {
    return (
      <div className={styles.dashboard}>
        <aside className={styles.sidebar}>
          <div className={styles.sidebarHeader}>
            <h2>Artist Dashboard</h2>
          </div>
          <div className={styles.sidebarNav}>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                style={{
                  height: 48,
                  background: "#f3f4f6",
                  margin: "8px 0",
                  borderRadius: 8,
                }}
              />
            ))}
          </div>
        </aside>
        <main className={styles.mainContent}>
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
    <div className={styles.dashboard}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <h2>Artist Dashboard</h2>
        </div>
        <nav className={styles.sidebarNav}>
          <button
            className={`${styles.navItem} ${activeTab === "bookings" ? styles.active : ""}`}
            onClick={() => handleTabChange("bookings")}
          >
            <Icons.Calendar />
            Bookings
          </button>

          <button
            className={`${styles.navItem} ${activeTab === "earnings" ? styles.active : ""}`}
            onClick={() => handleTabChange("earnings")}
          >
            <Icons.Revenue />
            Earnings
          </button>

          <button
            className={`${styles.navItem} ${activeTab === "availability" ? styles.active : ""}`}
            onClick={() => handleTabChange("availability")}
          >
            <Icons.Clock />
            Availability
          </button>

          <button
            className={`${styles.navItem} ${activeTab === "community" ? styles.active : ""}`}
            onClick={() => handleTabChange("community")}
          >
            <Icons.People />
            Community
          </button>

          <button
            className={`${styles.navItem} ${activeTab === "rewards" ? styles.active : ""}`}
            onClick={() => handleTabChange("rewards")}
          >
            <Icons.Star />
            Rewards
          </button>

          <button
            className={`${styles.navItem} ${activeTab === "analytics" ? styles.active : ""}`}
            onClick={() => handleTabChange("analytics")}
          >
            <Icons.View />
            Analytics
          </button>

          <button
            className={`${styles.navItem} ${activeTab === "share" ? styles.active : ""}`}
            onClick={() => handleTabChange("share")}
          >
            <Icons.CheckCircle />
            Share Profile
          </button>

          <div className={styles.navDivider} />

          <button
            className={`${styles.navItem} ${activeTab === "portfolio" ? styles.active : ""}`}
            onClick={() => handleTabChange("portfolio")}
          >
            <Icons.User />
            Profile
          </button>

          <Link href="/artist/profile/edit" className={styles.navItem}>
             <Icons.Settings />
             Account
          </Link>

          <Link href="/artist/settings" className={styles.navItem}>
             <Icons.Wallet />
             Payments
          </Link>
        </nav>
        <div className={styles.sidebarFooter}>
          <Link href="/" className={styles.backLink}>
            ← Back to Home
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className={styles.mainContent}>
        {/* Dynamic Header */}
        <div className={styles.header}>
          <div>
            <h1>
              {activeTab === "bookings"
                ? "Dashboard Overview"
                : activeTab === "share"
                  ? "Share Profile"
                  : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
            </h1>
            <p className={styles.subtitle}>
              {activeTab === "bookings" &&
                "Manage your appointments and schedule"}
              {activeTab === "earnings" && "Track your revenue and payouts"}
              {activeTab === "availability" && "Set your working hours"}
              {activeTab === "analytics" && "View your performance insights"}
              {activeTab === "share" && "Promote your profile"}
              {activeTab === "community" && "Engage with your followers"}
              {activeTab === "rewards" &&
                "Track achievements and redeem points"}
            </p>
          </div>
          <div className={styles.userInfo}>
            <span>{getGreeting()}, User</span>
          </div>
        </div>

        {/* Content Tabs */}
        {activeTab === "bookings" && (
          <div className={styles.contentSection}>
            {/* Stats Cards - Only for Bookings/Overview */}
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <h3>Total Earnings</h3>
                <p className={styles.statValue}>
                  ₹{earnings?.totalEarnings?.toLocaleString() || "0"}
                </p>
                <span className={styles.statTrend}>+12% from last month</span>
              </div>
              <div className={styles.statCard}>
                <h3>Pending Payout</h3>
                <p className={styles.statValue}>
                  ₹{earnings?.pendingPayout?.toLocaleString() || "0"}
                </p>
                <button className={styles.actionLink}>Request Payout</button>
              </div>
              <div className={styles.statCard}>
                <h3>Completed Bookings</h3>
                <p className={styles.statValue}>
                  {earnings?.completedBookings || "0"}
                </p>
              </div>
              <div className={styles.statCard}>
                <h3>Upcoming</h3>
                <p className={styles.statValue}>
                  {bookings.filter((b) => b.status === "CONFIRMED").length}
                </p>
              </div>
            </div>

            <h2>Recent Bookings</h2>
            <div className={styles.bookingsTable}>
              <div className={styles.tableHeader}>
                <span>Customer</span>
                <span>Service</span>
                <span>Date & Time</span>
                <span>Amount</span>
                <span>Status</span>
                <span>Actions</span>
              </div>
              {bookings.length === 0 ? (
                <div
                  style={{
                    padding: 40,
                    textAlign: "center",
                    gridColumn: "1/-1",
                    color: "#6b7280",
                  }}
                >
                  <Icons.Calendar
                    size={48}
                    style={{
                      margin: "0 auto 16px",
                      display: "block",
                      opacity: 0.5,
                    }}
                  />
                  <p>No bookings found.</p>
                </div>
              ) : (
                bookings.map((booking) => (
                  <div key={booking.id} className={styles.tableRow}>
                    <span className={styles.customerName}>
                      {booking.customer?.name || "Unknown"}
                    </span>
                    <span>{booking.serviceType}</span>
                    <span>
                      {new Date(booking.eventDate).toLocaleDateString()}
                    </span>
                    <span className={styles.amount}>
                      ₹{booking.amount.toLocaleString()}
                    </span>
                    <span
                      className={styles.statusBadge}
                      style={{ backgroundColor: statusColors[booking.status] }}
                    >
                      {booking.status}
                    </span>
                    <div className={styles.actionButtons}>
                      {booking.status === "PENDING" && (
                        <>
                          <button
                            className={styles.btnAccept}
                            onClick={() => handleAccept(booking.id)}
                            disabled={loadingBookingId === booking.id}
                          >
                            Accept
                          </button>
                          <button
                            className={styles.btnReject}
                            onClick={() => handleCancel(booking.id)}
                            disabled={loadingBookingId === booking.id}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {booking.status === "CONFIRMED" && (
                        <button
                          className={styles.btnReject}
                          onClick={() => handleCancel(booking.id)}
                          disabled={loadingBookingId === booking.id}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Pagination Controls */}
            <div className={styles.pagination}>
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className={styles.pageBtn}
              >
                Previous
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className={styles.pageBtn}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* Portfolio Tab */}
        {activeTab === "portfolio" && artistId && (
          <div className={styles.tabContent}>
             <PortfolioManager artistId={artistId || ""} services={services} />
          </div>
        )}

        {/* Share Tab */}
        {activeTab === "share" && (
          <div className={styles.tabContent}>
            <ShareableProfile />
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
