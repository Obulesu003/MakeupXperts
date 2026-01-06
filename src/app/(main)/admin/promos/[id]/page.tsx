"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import styles from "../page.module.css"; // Reuse premium styles
import { Icons } from "@/components/Icons";
import Toast from "@/components/Toast";

export default function PromoDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [promo, setPromo] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [toast, setToast] = useState("");

  const fetchPromoDetails = async () => {
    try {
      const res = await fetch(`/api/admin/promos/${id}`);
      if (res.ok) {
        setPromo(await res.json());
      } else {
        setToast("Failed to load promo details");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPromoDetails();
  }, [id, fetchPromoDetails]);

  if (loading) return <div className={styles.container}>Loading...</div>;
  if (!promo) return <div className={styles.container}>Promo not found</div>;

  const totalRevenue =
    promo.bookings?.reduce(
      (sum: number, b: any) => sum + (b.totalAmount || 0),
      0,
    ) || 0;
  const totalDiscount =
    promo.bookings?.reduce(
      (sum: number, b: any) => sum + (b.discountApplied || 0),
      0,
    ) || 0;
  const roi =
    totalDiscount > 0
      ? ((totalRevenue - totalDiscount) / totalDiscount).toFixed(1) + "x"
      : "∞"; // Simplified ROI

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>{promo.code}</h1>
          <p className={styles.subtitle}>
            {promo.active ? "Active" : "Inactive"} • Created{" "}
            {new Date(promo.createdAt).toLocaleDateString()}
          </p>
        </div>
        <Link href="/admin/promos" className={styles.backBtn}>
          Back to List
        </Link>
      </div>

      {/* Stats Grid */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Redemptions</div>
          <div className={styles.statValue}>{promo.usedCount}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Revenue Generated</div>
          <div className={styles.statValue} style={{ color: "#22c55e" }}>
            ₹{totalRevenue.toLocaleString()}
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Discount Given</div>
          <div className={styles.statValue} style={{ color: "#ef4444" }}>
            ₹{totalDiscount.toLocaleString()}
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}> ROI Ratio</div>
          <div className={styles.statValue} style={{ color: "#fbbf24" }}>
            {roi}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        className={styles.tabs}
        style={{ marginBottom: "20px", display: "flex", gap: "10px" }}
      >
        <button
          className={
            activeTab === "overview" ? styles.createBtn : styles.backBtn
          }
          onClick={() => setActiveTab("overview")}
          style={{ borderRadius: "8px", padding: "10px 20px", border: "none" }}
        >
          Redemption History
        </button>
        <button
          className={
            activeTab === "settings" ? styles.createBtn : styles.backBtn
          }
          onClick={() => setActiveTab("settings")}
          style={{ borderRadius: "8px", padding: "10px 20px", border: "none" }}
        >
          Targeting & Settings
        </button>
      </div>

      {/* Tab Content */}
      <div
        className={styles.tableContainer}
        style={{ padding: "24px", minHeight: "400px" }}
      >
        {activeTab === "overview" && (
          <>
            <h3 style={{ color: "white", marginBottom: "16px" }}>
              Recent Bookings with this Code
            </h3>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Attributes</th>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Service</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {promo.bookings?.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      style={{ textAlign: "center", padding: "2rem" }}
                    >
                      No redemptions yet.
                    </td>
                  </tr>
                ) : (
                  promo.bookings?.map((booking: any) => (
                    <tr key={booking.id}>
                      <td>
                        <span
                          className={styles.badge}
                          style={{ background: "#3b82f6" }}
                        >
                          VERIFIED
                        </span>
                      </td>
                      <td style={{ fontFamily: "monospace" }}>
                        #{booking.id.slice(-6)}
                      </td>
                      <td>{booking.user?.name || "Unknown"}</td>
                      <td>
                        {new Date(booking.createdAt).toLocaleDateString()}
                      </td>
                      <td>{booking.serviceType || "General Service"}</td>
                      <td>₹{booking.totalAmount}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </>
        )}

        {activeTab === "settings" && (
          <div style={{ maxWidth: "600px" }}>
            <h3 style={{ color: "white", marginBottom: "24px" }}>
              Smart Targeting Rules
            </h3>

            <div className={styles.inputGroup}>
              <label>Service Restrictions (JSON Array)</label>
              <input
                className={styles.input}
                value={promo.applicableServices || ""}
                placeholder='["BRIDAL", "HAIR"]'
                readOnly
              />
              <small style={{ color: "#666" }}>
                Edit functionality coming in next update.
              </small>
            </div>

            <div className={styles.inputGroup} style={{ marginTop: "20px" }}>
              <label>Private User Target (User ID)</label>
              <input
                className={styles.input}
                value={promo.targetUserId || ""}
                placeholder="Shared Code (Public)"
                readOnly
              />
            </div>

            <div className={styles.inputGroup} style={{ marginTop: "20px" }}>
              <label>Shareable Smart Link</label>
              <div
                className={styles.codeBox}
                onClick={() => {
                  navigator.clipboard.writeText(
                    `https://makeupexperts.com/book?code=${promo.code}`,
                  );
                  setToast("Link Copied!");
                }}
              >
                https://makeupexperts.com/book?code={promo.code}{" "}
                <Icons.Copy size={14} />
              </div>
            </div>
          </div>
        )}
      </div>

      {toast && <Toast message={toast} onClose={() => setToast("")} />}
    </div>
  );
}
