"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "../page.module.css"; // Reuse the list page CSS for consistency
import { Icons } from "@/components/Icons";
import Toast from "@/components/Toast";
import RevenueChart from "@/components/admin/RevenueChart";
import DataTable from "@/components/admin/DataTable";

// Custom CSS for Detail Page Specifics (Inline or separate module? module is better but reusing is faster for now. I will use inline for specific layout)
// Actually, let's stick to the styling provided in the previous step and extend it with inline styles for the dashboard grid.

export default function ArtistDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview"); // overview, bookings, financial, reviews, insights
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutForm, setPayoutForm] = useState({
    amount: "",
    transactionId: "",
    notes: "",
  });
  const [processedMsg, setProcessedMsg] = useState("");

  const fetchAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/artists/${id}/analytics`);
      if (res.ok) {
        setData(await res.json());
      } else {
        throw new Error("Failed to load data");
      }
    } catch (_e) {
      setProcessedMsg("Failed to load artist data");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const handlePayout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/admin/artists/${id}/payouts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payoutForm),
      });
      if (res.ok) {
        setProcessedMsg("Payout recorded successfully");
        setShowPayoutModal(false);
        setPayoutForm({ amount: "", transactionId: "", notes: "" });
        fetchAnalytics(); // Refresh
      } else {
        throw new Error("Failed");
      }
    } catch (_e) {
      setProcessedMsg("Failed to record payout");
    }
  };

  if (loading)
    return <div className={styles.loading}>Loading Artist 360 View...</div>;
  if (!data) return <div className={styles.empty}>Artist not found</div>;

  const { artist, stats, charts, payouts, recentBookings } = data;

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div style={{ display: "flex", gap: "16px", alignItems: "center" }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "var(--color-gold)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              fontWeight: "bold",
            }}
          >
            {artist.fullName.charAt(0)}
          </div>
          <div>
            <h1 style={{ marginBottom: 4 }}>{artist.fullName}</h1>
            <p>
              {artist.city} • Joined{" "}
              {new Date(artist.user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            className={styles.backBtn}
            onClick={() => router.push("/admin/artists")}
          >
            Back to List
          </button>
          <a
            href={`tel:${artist.phone}`}
            className={styles.actionBtn}
            style={{
              background: "var(--color-gold)",
              color: "black",
              padding: "10px 20px",
              borderRadius: 8,
              textDecoration: "none",
              fontWeight: 600,
            }}
          >
            Contact
          </a>
        </div>
      </div>

      {/* Navigation */}
      <div className={styles.filters} style={{ justifyContent: "flex-start" }}>
        <div className={styles.tabs}>
          {["overview", "bookings", "financial", "reviews", "insights"].map(
            (tab) => (
              <button
                key={tab}
                className={activeTab === tab ? styles.active : ""}
                onClick={() => setActiveTab(tab)}
                style={{ textTransform: "capitalize" }}
              >
                {tab}
              </button>
            ),
          )}
        </div>
      </div>

      {/* TAB CONTENT */}

      {/* 1. OVERVIEW */}
      {activeTab === "overview" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          {/* Metrics Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "16px",
            }}
          >
            <MetricCard
              label="Lifetime Revenue"
              value={`₹${stats.totalRevenue.toLocaleString()}`}
              icon={<Icons.Revenue />}
              color="green"
            />
            <MetricCard
              label="Total Bookings"
              value={stats.totalBookings}
              icon={<Icons.Calendar />}
              color="blue"
            />
            <MetricCard
              label="Wallet Balance"
              value={`₹${stats.walletBalance.toLocaleString()}`}
              icon={<Icons.Wallet />}
              color="gold"
            />
            <MetricCard
              label="Reliability"
              value={`${Math.round(stats.reliabilityScore)}%`}
              icon={<Icons.Shield />}
              color={stats.reliabilityScore > 90 ? "green" : "red"}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr",
              gap: "24px",
            }}
          >
            {/* Revenue Chart */}
            <div className={styles.tableContainer} style={{ padding: "24px" }}>
              <h3
                style={{
                  marginBottom: "16px",
                  color: "var(--color-white-muted)",
                }}
              >
                Revenue Trend (6 Months)
              </h3>
              <RevenueChart data={charts.revenue} />
            </div>

            {/* Service Breakdown - Simple List for now */}
            <div className={styles.tableContainer} style={{ padding: "24px" }}>
              <h3
                style={{
                  marginBottom: "16px",
                  color: "var(--color-white-muted)",
                }}
              >
                Top Services
              </h3>
              {charts.services.map((s: any) => (
                <div
                  key={s.name}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: "12px",
                    paddingBottom: "8px",
                    borderBottom: "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <span style={{ color: "white" }}>{s.name}</span>
                  <span
                    style={{ color: "var(--color-gold)", fontWeight: "bold" }}
                  >
                    {s.value}
                  </span>
                </div>
              ))}
              {charts.services.length === 0 && (
                <p className={styles.empty}>No bookings yet</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. BOOKINGS */}
      {activeTab === "bookings" && (
        <div className={styles.tableContainer}>
          <DataTable<any>
            data={recentBookings} // ideally fetch all
            searchKey="serviceType"
            columns={[
              {
                key: "createdAt",
                header: "Date",
                render: (val) => new Date(val).toLocaleDateString(),
              },
              { key: "serviceType", header: "Service" },
              {
                key: "status",
                header: "Status",
                render: (val) => (
                  <span
                    className={styles.badge}
                    style={{
                      background: val === "COMPLETED" ? "#22c55e" : "#f59e0b",
                    }}
                  >
                    {val}
                  </span>
                ),
              },
              { key: "amount", header: "Amount", render: (val) => `₹${val}` },
              {
                key: "artistEarning",
                header: "Earnings",
                render: (val) => `₹${val}`,
              },
            ]}
          />
        </div>
      )}

      {/* 3. FINANCIALS */}
      {activeTab === "financial" && (
        <div>
          <div style={{ display: "flex", gap: "24px", marginBottom: "24px" }}>
            <div
              style={{
                flex: 1,
                padding: "24px",
                background:
                  "linear-gradient(135deg, var(--color-gold), #d97706)",
                borderRadius: "12px",
                color: "black",
              }}
            >
              <h3>Available for Payout</h3>
              <div style={{ fontSize: "3rem", fontWeight: "bold" }}>
                ₹{stats.walletBalance.toLocaleString()}
              </div>
              <button
                onClick={() => setShowPayoutModal(true)}
                style={{
                  marginTop: "16px",
                  background: "black",
                  color: "white",
                  padding: "12px 24px",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                Process Payout
              </button>
            </div>
            <div
              style={{
                flex: 1,
                padding: "24px",
                background: "rgba(255,255,255,0.05)",
                borderRadius: "12px",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <h3 style={{ color: "var(--color-white-muted)" }}>
                Total Earnings
              </h3>
              <div style={{ fontSize: "2rem", color: "white" }}>
                ₹{stats.totalRevenue.toLocaleString()}
              </div>
              <div
                style={{
                  marginTop: "12px",
                  color: "var(--color-white-subtle)",
                }}
              >
                Total Commission Paid: ₹{stats.totalCommission.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Bank Details Card */}
          <div
            style={{
              marginBottom: "24px",
              padding: "24px",
              background: "var(--color-black-light)",
              borderRadius: "12px",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "16px",
              }}
            >
              <div
                style={{
                  padding: "8px",
                  background: "rgba(255,255,255,0.05)",
                  borderRadius: "8px",
                  color: "var(--color-gold)",
                }}
              >
                <Icons.Bank size={20} />
              </div>
              <h3 style={{ margin: 0 }}>Banking Information</h3>
            </div>
            {data.bankDetails ? (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "24px",
                }}
              >
                <div>
                  <div
                    style={{
                      color: "var(--color-white-muted)",
                      fontSize: "0.875rem",
                    }}
                  >
                    Account Holder
                  </div>
                  <div style={{ fontWeight: "bold" }}>
                    {data.bankDetails.accountHolderName}
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      color: "var(--color-white-muted)",
                      fontSize: "0.875rem",
                    }}
                  >
                    Bank Name
                  </div>
                  <div style={{ fontWeight: "bold" }}>
                    {data.bankDetails.bankName}
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      color: "var(--color-white-muted)",
                      fontSize: "0.875rem",
                    }}
                  >
                    Account Number
                  </div>
                  <div style={{ fontWeight: "bold", fontFamily: "monospace" }}>
                    {data.bankDetails.accountNumber}
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      color: "var(--color-white-muted)",
                      fontSize: "0.875rem",
                    }}
                  >
                    IFSC Code
                  </div>
                  <div style={{ fontWeight: "bold" }}>
                    {data.bankDetails.ifscCode}
                  </div>
                </div>
                {data.bankDetails.upiId && (
                  <div>
                    <div
                      style={{
                        color: "var(--color-white-muted)",
                        fontSize: "0.875rem",
                      }}
                    >
                      UPI ID
                    </div>
                    <div style={{ fontWeight: "bold" }}>
                      {data.bankDetails.upiId}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div
                style={{
                  color: "var(--color-white-muted)",
                  fontStyle: "italic",
                }}
              >
                Artist has not submitted bank details yet.
              </div>
            )}
          </div>

          <h3 style={{ marginBottom: "16px", color: "white" }}>
            Payout History
          </h3>
          <div className={styles.tableContainer}>
            <DataTable<any>
              data={payouts}
              columns={[
                {
                  key: "createdAt",
                  header: "Date",
                  render: (val) => new Date(val).toLocaleDateString(),
                },
                {
                  key: "amount",
                  header: "Amount",
                  render: (val) => `₹${val.toLocaleString()}`,
                },
                {
                  key: "status",
                  header: "Status",
                  render: (val) => (
                    <span style={{ color: "#22c55e", fontWeight: "bold" }}>
                      {val}
                    </span>
                  ),
                },
                { key: "transactionId", header: "Tx Ref" },
              ]}
            />
          </div>
        </div>
      )}

      {/* 4. REVIEWS (Placeholder mainly as API doesn't return full list yet, but structure is here) */}
      {activeTab === "reviews" && (
        <div className={styles.empty}>
          <Icons.Star size={40} style={{ color: "var(--color-gold)" }} />
          <h2>{stats.rating || "No Ratings"} / 5</h2>
          <p>Detailed reviews integration coming soon.</p>
        </div>
      )}

      {/* 5. INSIGHTS */}
      {activeTab === "insights" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: "24px",
          }}
        >
          <div className={styles.tableContainer} style={{ padding: "24px" }}>
            <h3>Client Retention</h3>
            <div
              style={{
                fontSize: "3rem",
                fontWeight: "bold",
                color: "#4ade80",
                margin: "20px 0",
              }}
            >
              {stats.retentionRate.toFixed(1)}%
            </div>
            <p style={{ color: "var(--color-white-muted)" }}>
              of customers book this artist more than once.
            </p>
          </div>
          <div className={styles.tableContainer} style={{ padding: "24px" }}>
            <h3>Booking Reliability</h3>
            <div
              style={{
                fontSize: "3rem",
                fontWeight: "bold",
                color: stats.reliabilityScore > 90 ? "#4ade80" : "#f87171",
                margin: "20px 0",
              }}
            >
              {Math.round(stats.reliabilityScore)}%
            </div>
            <p style={{ color: "var(--color-white-muted)" }}>
              bookings completed without cancellation.
            </p>
          </div>
          <div className={styles.tableContainer} style={{ padding: "24px" }}>
            <h3>Avg Booking Value</h3>
            <div
              style={{
                fontSize: "2rem",
                fontWeight: "bold",
                color: "white",
                margin: "20px 0",
              }}
            >
              ₹{Math.round(stats.avgBookingValue).toLocaleString()}
            </div>
          </div>
        </div>
      )}

      {/* Payout Modal */}
      {showPayoutModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "var(--color-black-light)",
              padding: "32px",
              borderRadius: "16px",
              width: "400px",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <h2>Record Payout</h2>
            <form
              onSubmit={handlePayout}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
                marginTop: "24px",
              }}
            >
              <div>
                <label
                  style={{
                    display: "block",
                    color: "var(--color-white-muted)",
                    marginBottom: "8px",
                  }}
                >
                  Amount (₹)
                </label>
                <input
                  type="number"
                  value={payoutForm.amount}
                  onChange={(e) =>
                    setPayoutForm({ ...payoutForm, amount: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "12px",
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "white",
                    borderRadius: "8px",
                  }}
                  required
                />
              </div>
              <div>
                <label
                  style={{
                    display: "block",
                    color: "var(--color-white-muted)",
                    marginBottom: "8px",
                  }}
                >
                  Transaction ID (Optional)
                </label>
                <input
                  type="text"
                  value={payoutForm.transactionId}
                  onChange={(e) =>
                    setPayoutForm({
                      ...payoutForm,
                      transactionId: e.target.value,
                    })
                  }
                  style={{
                    width: "100%",
                    padding: "12px",
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "white",
                    borderRadius: "8px",
                  }}
                />
              </div>
              <div style={{ display: "flex", gap: "12px", marginTop: "12px" }}>
                <button
                  type="button"
                  onClick={() => setShowPayoutModal(false)}
                  style={{
                    flex: 1,
                    padding: "12px",
                    background: "transparent",
                    border: "1px solid rgba(255,255,255,0.2)",
                    color: "white",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    flex: 1,
                    padding: "12px",
                    background: "var(--color-gold)",
                    border: "none",
                    color: "black",
                    borderRadius: "8px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {processedMsg && (
        <Toast message={processedMsg} onClose={() => setProcessedMsg("")} />
      )}
    </div>
  );
}

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
}

const MetricCard = ({ label, value, icon, color }: MetricCardProps) => (
  <div
    style={{
      padding: "20px",
      background: "var(--color-black-light)",
      borderRadius: "12px",
      border: "1px solid rgba(255,255,255,0.05)",
      display: "flex",
      alignItems: "center",
      gap: "16px",
    }}
  >
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: "12px",
        background: `rgba(255,255,255,0.05)`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: color === "gold" ? "var(--color-gold)" : color,
      }}
    >
      {icon}
    </div>
    <div>
      <div style={{ color: "var(--color-white-muted)", fontSize: "0.875rem" }}>
        {label}
      </div>
      <div style={{ color: "white", fontSize: "1.25rem", fontWeight: "bold" }}>
        {value}
      </div>
    </div>
  </div>
);
