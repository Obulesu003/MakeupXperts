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
  const [availability, setAvailability] = useState<any[] | null>(null);
  const [rewards, setRewards] = useState<any>(null);
  
  // Granular Loading States
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [earningsLoading, setEarningsLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(true); // For artist ID
  
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [loadingBookingId, setLoadingBookingId] = useState<string | null>(null);

  const [portfolioItems, setPortfolioItems] = useState<any[]>([]);
  const [artistId, setArtistId] = useState<string | null>(null);
  const [artistProfile, setArtistProfile] = useState<any>(null); // Store full profile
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

  const fetchBookings = useCallback(async () => {
    setBookingsLoading(true);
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
    } finally {
      setBookingsLoading(false);
    }
  }, [page]);

  const fetchEarnings = useCallback(async () => {
    // Check if we already have earnings data to avoid flicker if just switching tabs
    if (!earnings) setEarningsLoading(true);
    try {
      const response = await fetch("/api/earnings");
      if (response.ok) {
        setEarnings(await response.json());
      }
    } catch (error) {
      console.error("Error fetching earnings:", error);
    } finally {
      setEarningsLoading(false);
    }
  }, [earnings]);

  const fetchAvailability = async () => {
    try {
      const res = await fetch("/api/artist/availability");
      if (res.ok) {
        const data = await res.json();
        setAvailability(Array.isArray(data) ? data : data.blocks || []);
      }
    } catch (e) { console.error(e); }
  };

  const fetchRewards = async () => {
    try {
      const res = await fetch("/api/artist/dashboard/rewards");
      if (res.ok) setRewards(await res.json());
    } catch (e) { console.error(e); }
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

  const fetchProfile = useCallback(async () => {
     setProfileLoading(true);
      try {
        const profileRes = await fetch("/api/artist/profile");
        if (profileRes.ok) {
          const profile = await profileRes.json();
          if (profile.id) {
            setArtistId(profile.id);
            setArtistProfile(profile); // Save full profile
            setServices(profile.expertise || []);
            // Lazy load portfolio only after we have ID
            fetchPortfolio(profile.id);
          }
        }
      } catch (e) {
        console.error("Error fetching profile", e);
      } finally {
        setProfileLoading(false);
      }
  }, []);


  // Fetch bookings when page or tab changes
  useEffect(() => {
    if (activeTab === "bookings") {
      fetchBookings();
    }
  }, [page, activeTab, fetchBookings]);

  // Initial Data Load (Parallel)
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status === "authenticated" && (session?.user as any)?.role === "ARTIST") {
        // Fire requests in parallel without awaiting them together
        fetchBookings();
        fetchEarnings();
        fetchProfile();
        fetchAvailability();
        fetchRewards();
    }
  }, [status, session, router, fetchBookings, fetchEarnings, fetchProfile]);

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

  return (
    <div className={styles.dashboard}>
      {/* Sidebar - Always Visible */}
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
            <span>{getGreeting()}, {session?.user?.name || "User"}</span>
          </div>
        </div>

        {/* Content Tabs */}
        {activeTab === "bookings" && (
          <div className={styles.contentSection}>
            {/* Stats Cards - Only for Bookings/Overview */}
            <div className={styles.statsGrid}>
              {earningsLoading ? (
                 <>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                 </>
              ) : (
                <>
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
                </>
              )}
            </div>

            <h2>Recent Bookings</h2>
            {bookingsLoading ? (
               <div className={styles.skeletonTable}>
                 {[1,2,3].map(i => <div key={i} style={{height: 60, background: '#1c1c1c', marginBottom: 10, borderRadius: 8}}></div>)}
               </div>
            ) : (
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
            )}

            {/* Pagination Controls */}
            {!bookingsLoading && bookings.length > 0 && (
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
            )}
          </div>
        )}

        {/* Earnings Tab */}
        {activeTab === "earnings" && (
          <div className={styles.tabContent}>
            <ArtistEarnings initialData={earnings} />
          </div>
        )}

        {/* Availability Tab */}
        {activeTab === "availability" && (
          <div className={styles.tabContent}>
            <AvailabilityManager initialBlocks={availability || undefined} />
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <div className={styles.tabContent}>
            <ArtistAnalytics />
          </div>
        )}

        {/* Community Tab */}
        {activeTab === "community" && (
          <div className={styles.tabContent}>
            <ArtistFollowers />
          </div>
        )}

        {/* Rewards Tab */}
        {activeTab === "rewards" && (
          <div className={styles.tabContent}>
            <ArtistRewards initialData={rewards} />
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
            <ShareableProfile profile={artistProfile} />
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
