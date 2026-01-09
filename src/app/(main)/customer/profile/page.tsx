"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import ImageUpload from "@/components/ImageUpload";
import Toast from "@/components/Toast";

interface ProfileData {
  name: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  tier: string;
  status: string;
  reputationScore: number;
  loyaltyPoints: number;
  totalBookings: number;
  totalSpent: number;
  tierProgress: number;
  nextTier?: string;
  memberSince: string;
  referralCode?: string;
  profilePicture?: string;
}

export default function CustomerProfilePage() {
  const { status } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"details" | "bookings">("details");
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    dateOfBirth: "",
    profilePicture: "",
  });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [profileRes, bookingsRes] = await Promise.all([
        fetch("/api/customer/profile"),
        fetch("/api/customer/dashboard/bookings"),
      ]);

      if (profileRes.ok) {
        const data = await profileRes.json();
        if (data.success) {
          setProfile(data.profile);
          setFormData({
            name: data.profile.name || "",
            phone: data.profile.phone || "",
            dateOfBirth: data.profile.dateOfBirth || "",
            profilePicture: data.profile.profilePicture || "",
          });
        }
      }

      if (bookingsRes.ok) {
        const data = await bookingsRes.json();
        setBookings(data.bookings || []);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/customer/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setProfile(data.profile);
        setEditing(false);
        setToast({ message: "Profile updated successfully!", type: "success" });
      } else {
        setToast({ message: data.error || "Failed to update profile", type: "error" });
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      setToast({ message: "Error updating profile", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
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
    return "#EF4444";
  };

  if (status === "loading" || loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      <div className={styles.profileContent}>
        {/* Profile Header */}
        <div className={styles.header}>
            <button 
                onClick={() => router.push("/customer/dashboard")}
                className={styles.backButtonAbsolute}
                style={{ position: 'absolute', top: 20, left: 20, background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
            >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width: 20, height: 20}}>
                    <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
                Back
            </button>
          <div className={styles.headerInfo}>
            <div className={styles.avatar}>
              {profile?.profilePicture ? (
                  <img src={profile.profilePicture} alt={profile.name} style={{width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%'}} />
              ) : (
                  profile?.name?.charAt(0).toUpperCase() || "U"
              )}
            </div>
            <div className={styles.headerText}>
              <h1 className={styles.name}>{profile?.name || "Customer"}</h1>
              <p className={styles.email}>{profile?.email}</p>
              {profile?.referralCode && (
                  <p className={styles.referralCode} style={{ fontSize: '0.9rem', color: 'var(--color-primary)', marginTop: '4px' }}>
                      Referral Code: <strong>{profile.referralCode}</strong>
                  </p>
              )}
              {profile?.memberSince && (
                <span className={styles.memberSince}>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ width: 14, height: 14, marginRight: 6 }}
                  >
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  Member since {formatDate(profile.memberSince)}
                </span>
              )}
            </div>
          </div>

          {/* Tier Badge */}
          <div
            className={styles.tierBadge}
            style={{
              borderColor: getTierColor(profile?.tier || "BRONZE"),
              boxShadow: `0 0 30px ${getTierColor(profile?.tier || "BRONZE")}40`,
            }}
          >
            <svg
              className={styles.tierIcon}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
                fill="#C9A962"
                stroke="#C9A962"
              />
            </svg>
            <span
              className={styles.tierName}
              style={{ color: getTierColor(profile?.tier || "BRONZE") }}
            >
              {profile?.tier || "BRONZE"}
            </span>
            {profile?.nextTier && (
              <span className={styles.tierProgress}>
                {profile.tierProgress}% to {profile.nextTier}
              </span>
            )}
          </div>
        </div>

        {/* Stats Grid */}
        <div className={styles.statsGrid}>
          {/* Reputation Score */}
          <div className={styles.statCard}>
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
            <div className={styles.statContent}>
              <span
                className={styles.statValue}
                style={{
                  color: getReputationColor(profile?.reputationScore || 0),
                }}
              >
                {profile?.reputationScore || 0}/100
              </span>
              <span className={styles.statLabel}>Reputation</span>
            </div>
          </div>

          {/* Loyalty Points */}
          <div className={styles.statCard}>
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
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {(profile?.loyaltyPoints || 0).toLocaleString()}
              </span>
              <span className={styles.statLabel}>Points</span>
            </div>
          </div>

          {/* Total Bookings */}
          <div className={styles.statCard}>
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
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {profile?.totalBookings || 0}
              </span>
              <span className={styles.statLabel}>Bookings</span>
            </div>
          </div>

          {/* Total Spent */}
          <div className={styles.statCard}>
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
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {formatCurrency(profile?.totalSpent || 0)}
              </span>
              <span className={styles.statLabel}>Spent</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === "details" ? styles.activeTab : ""}`}
            onClick={() => setActiveTab("details")}
          >
            Profile Details
          </button>
          <button
            className={`${styles.tab} ${activeTab === "bookings" ? styles.activeTab : ""}`}
            onClick={() => setActiveTab("bookings")}
          >
            Booking History
          </button>
        </div>

        {/* Profile Details Tab */}
        {activeTab === "details" && (
          <div className={styles.detailsSection}>
            <div className={styles.sectionHeader}>
              <h2>Profile Details</h2>
              {!editing && (
                <button
                  className={styles.editBtn}
                  onClick={() => setEditing(true)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ width: 16, height: 16 }}
                  >
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  Edit Profile
                </button>
              )}
            </div>

            {editing ? (
              <div className={styles.editForm}>
                  <div className={styles.formGroup} style={{ marginBottom: '24px' }}>
                     <label>Profile Picture</label>
                     <ImageUpload
                         label="Change Photo"
                         currentImage={formData.profilePicture}
                         onUpload={(url) => setFormData(prev => ({ ...prev, profilePicture: url }))}
                         folder="profile-pictures"
                     />
                  </div>
                  <div className={styles.formGroup}>
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Enter your full name"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Phone Number</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="+91 XXXXXXXXXX"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Date of Birth</label>
                  <input
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) =>
                      setFormData({ ...formData, dateOfBirth: e.target.value })
                    }
                    onClick={(e) => e.currentTarget.showPicker()}
                  />
                </div>
                <div className={styles.formActions}>
                  <button
                    className={styles.cancelBtn}
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </button>
                  <button
                    className={styles.saveBtn}
                    onClick={saveProfile}
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.detailsList}>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Full Name</span>
                  <span className={styles.detailValue}>
                    {profile?.name || "Not set"}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Email Address</span>
                  <span className={styles.detailValue}>{profile?.email}</span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Phone Number</span>
                  <span className={styles.detailValue}>
                    {profile?.phone || "Not set"}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Date of Birth</span>
                  <span className={styles.detailValue}>
                    {profile?.dateOfBirth
                      ? formatDate(profile.dateOfBirth)
                      : "Not set"}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Member Since</span>
                  <span className={styles.detailValue}>
                    {profile?.memberSince
                      ? formatDate(profile.memberSince)
                      : "N/A"}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Account Status</span>
                  <span
                    className={`${styles.detailValue} ${styles.statusBadge}`}
                  >
                    ● {profile?.status || "ACTIVE"}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Booking History Tab */}
        {activeTab === "bookings" && (
          <div className={styles.bookingsSection}>
            <div className={styles.sectionHeader}>
              <h2>Your Bookings ({bookings.length})</h2>
            </div>

            {bookings.length === 0 ? (
              <div className={styles.emptyState}>
                <svg
                  className={styles.emptyIcon}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <p>
                  No bookings found yet. Start your journey with our expert
                  artists!
                </p>
                <button
                  onClick={() => router.push("/artists")}
                  className={styles.btnPrimary}
                >
                  Find Artists
                </button>
              </div>
            ) : (
              <div className={styles.bookingsList}>
                {bookings.map((booking) => (
                  <div key={booking.id} className={styles.bookingCard}>
                    <div className={styles.bookingHeader}>
                      <div className={styles.bookingArtist}>
                        <div className={styles.bookingAvatar}>
                          {booking.artist.fullName.charAt(0)}
                        </div>
                        <div>
                          <h4>{booking.artist.fullName}</h4>
                          <span>{booking.serviceType}</span>
                        </div>
                      </div>
                      <span
                        className={`${styles.statusBadge} ${styles[booking.status.toLowerCase()]}`}
                      >
                        {booking.status}
                      </span>
                    </div>

                    <div className={styles.bookingDetails}>
                      <div className={styles.bookingInfo}>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <rect
                            x="3"
                            y="4"
                            width="18"
                            height="18"
                            rx="2"
                            ry="2"
                          />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        {new Date(booking.eventDate).toLocaleDateString(
                          "en-IN",
                          {
                            weekday: "long",
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          },
                        )}
                      </div>
                      <div className={styles.bookingInfo}>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
                          <circle cx="12" cy="9" r="2.5" />
                        </svg>
                        {booking.eventAddress}
                      </div>
                      <div className={styles.bookingAmount}>
                        {formatCurrency(booking.amount)}
                      </div>
                    </div>

                    {booking.status === "COMPLETED" && !booking.review && (
                      <div className={styles.bookingActions}>
                        <button className={styles.btnOutline}>
                          Leave a Review
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Quick Links */}
        <div className={styles.quickLinks}>
          <h2>Quick Actions</h2>
          <div className={styles.linksGrid}>
            <button onClick={() => router.push("/customer/dashboard")}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ width: 24, height: 24, marginBottom: 8 }}
              >
                <rect x="3" y="3" width="7" height="7" />
                <rect x="14" y="3" width="7" height="7" />
                <rect x="14" y="14" width="7" height="7" />
                <rect x="3" y="14" width="7" height="7" />
              </svg>
              Dashboard
            </button>
            <button onClick={() => router.push("/customer/achievements")}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ width: 24, height: 24, marginBottom: 8 }}
              >
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                <path d="M4 22h16" />
                <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                <path d="M14 14.66V17c0 .55.47.98.98 1.21C16.15 18.75 17 20.24 17 22" />
                <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
              </svg>
              Achievements
            </button>
            <button onClick={() => router.push("/customer/referrals")}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ width: 24, height: 24, marginBottom: 8 }}
              >
                <path d="M20.42 4.58a5.4 5.4 0 0 0-7.65 0l-.77.78-.77-.78a5.4 5.4 0 0 0-7.65 0C1.46 6.7 1.33 10.28 4 13l8 8 8-8c2.67-2.72 2.54-6.3.42-8.42z" />
              </svg>
              Refer & Earn
            </button>
            <button onClick={() => router.push("/customer/marketplace")}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ width: 24, height: 24, marginBottom: 8 }}
              >
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              Redeem Points
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
