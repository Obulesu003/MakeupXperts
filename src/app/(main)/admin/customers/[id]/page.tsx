"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import styles from "../page.module.css"; // Dedicated premium styles
import { Icons } from "@/components/Icons";
import Toast from "@/components/Toast";
import DataTable from "@/components/admin/DataTable";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function CustomerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [note, setNote] = useState("");
  const [toast, setToast] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/customers/${id}/analytics`);
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setNote(json.customer.adminNotes || "");
      }
    } catch (e) {
      console.error(e);
      setToast("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id, fetchData]);

  const handleAction = async (action: string, value: string) => {
    try {
      const res = await fetch(`/api/admin/customers/${id}/actions`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, value }),
      });
      if (res.ok) {
        setToast("Action updated successfully");
        fetchData(); // Refresh
      }
    } catch (e) {
      setToast("Action failed");
    }
  };

  const saveNote = async () => {
    handleAction("UPDATE_NOTE", note);
  };

  if (loading)
    return (
      <div
        className={styles.loading}
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "400px",
        }}
      >
        <LoadingSpinner size="lg" color="gold" />
      </div>
    );
  if (!data) return <div className={styles.empty}>Customer not found</div>;

  const { customer, stats, charts, bookings } = data;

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
              background: "#333",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 24,
              fontWeight: "bold",
            }}
          >
            {customer.name ? customer.name.charAt(0) : "U"}
          </div>
          <div>
            <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
              <h1 style={{ marginBottom: 4 }}>{customer.name}</h1>
              <span
                className={styles.badge}
                style={{
                  background:
                    customer.customerStatus === "ACTIVE"
                      ? "#22c55e"
                      : "#ef4444",
                }}
              >
                {customer.customerStatus}
              </span>
              {stats.isChurnRisk && (
                <span
                  className={styles.badge}
                  style={{ background: "#f97316" }}
                >
                  Churn Risk
                </span>
              )}
            </div>
            <p>
              {customer.email} • {customer.phone || "No Phone"} •{" "}
              {customer.customerTier} Member
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button
            className={styles.backBtn}
            onClick={() => router.push("/admin/customers")}
          >
            Back
          </button>

          {customer.customerStatus === "ACTIVE" ? (
            <button
              className={styles.deleteBtn}
              style={{ background: "#ef4444" }}
              onClick={() => {
                if (confirm("Are you sure you want to BAN this user?"))
                  handleAction("UPDATE_STATUS", "BANNED");
              }}
            >
              Ban Account
            </button>
          ) : (
            <button
              className={styles.approveBtn}
              onClick={() => handleAction("UPDATE_STATUS", "ACTIVE")}
            >
              Activate Account
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.filters} style={{ justifyContent: "flex-start" }}>
        <div className={styles.tabs}>
          <button
            className={activeTab === "overview" ? styles.active : ""}
            onClick={() => setActiveTab("overview")}
          >
            Overview
          </button>
          <button
            className={activeTab === "bookings" ? styles.active : ""}
            onClick={() => setActiveTab("bookings")}
          >
            Bookings
          </button>
          <button
            className={activeTab === "insights" ? styles.active : ""}
            onClick={() => setActiveTab("insights")}
          >
            Insights & Notes
          </button>
        </div>
      </div>

      {/* 1. OVERVIEW */}
      {activeTab === "overview" && (
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: "16px",
            }}
          >
            <MetricCard
              label="Lifetime Value"
              value={`₹${stats.totalSpent.toLocaleString()}`}
              icon={<Icons.Revenue />}
              color="gold"
            />
            <MetricCard
              label="Loyalty Points"
              value={stats.loyaltyPoints}
              icon={<Icons.Star />}
              color="purple"
            />
            <MetricCard
              label="Total Bookings"
              value={stats.totalBookings}
              icon={<Icons.Calendar />}
              color="blue"
            />
            <MetricCard
              label="Pending"
              value={stats.pendingBookings}
              icon={<Icons.Clock />}
              color="orange"
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "24px",
            }}
          >
            <div className={styles.tableContainer} style={{ padding: "24px" }}>
              <h3 style={{ marginBottom: "16px", color: "white" }}>
                Favorite Services
              </h3>
              {charts.services.length > 0 ? (
                charts.services.map((s: any) => (
                  <div
                    key={s.name}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "8px",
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
                ))
              ) : (
                <p className={styles.empty}>No service data yet</p>
              )}
            </div>

            <div className={styles.tableContainer} style={{ padding: "24px" }}>
              <h3 style={{ marginBottom: "16px", color: "white" }}>
                Admin Actions
              </h3>
              <div style={{ display: "flex", gap: "12px" }}>
                <button
                  className={styles.actionBtn}
                  onClick={() => alert("Feature coming soon: Send Coupon")}
                >
                  <Icons.Gift size={16} /> Send Discount
                </button>
                <button
                  className={styles.actionBtn}
                  onClick={() =>
                    handleAction(
                      "ADJUST_POINTS",
                      prompt(
                        "Enter points to add/remove (e.g., 100 or -50):",
                      ) || "0",
                    )
                  }
                >
                  <Icons.Star size={16} /> Adjust Points
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. BOOKINGS */}
      {activeTab === "bookings" && (
        <div className={styles.tableContainer}>
          <DataTable<any>
            data={bookings}
            columns={[
              {
                key: "createdAt",
                header: "Date",
                render: (val) => new Date(val).toLocaleDateString(),
              },
              {
                key: "artist",
                header: "Artist",
                render: (val) => val?.fullName || "Unknown",
              },
              { key: "serviceType", header: "Service" },
              {
                key: "status",
                header: "Status",
                render: (val) => (
                  <span
                    className={styles.badge}
                    style={{
                      background:
                        val === "COMPLETED"
                          ? "#22c55e"
                          : val === "CANCELLED"
                            ? "#ef4444"
                            : "#f59e0b",
                    }}
                  >
                    {val}
                  </span>
                ),
              },
              { key: "amount", header: "Amount", render: (val) => `₹${val}` },
            ]}
            searchKey="serviceType"
          />
        </div>
      )}

      {/* 3. INSIGHTS & NOTES */}
      {activeTab === "insights" && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "24px",
          }}
        >
          <div className={styles.tableContainer} style={{ padding: "24px" }}>
            <h3 style={{ marginBottom: "16px", color: "white" }}>
              Engagement Metrics
            </h3>
            <div style={{ marginBottom: "16px" }}>
              <div style={{ color: "var(--color-white-muted)" }}>
                Cancellation Rate
              </div>
              <div
                style={{
                  fontSize: "1.5rem",
                  fontWeight: "bold",
                  color: stats.cancellationRate > 20 ? "#ef4444" : "#22c55e",
                }}
              >
                {stats.cancellationRate.toFixed(1)}%
              </div>
            </div>
            <div>
              <div style={{ color: "var(--color-white-muted)" }}>
                Days Since Last Booking
              </div>
              <div
                style={{
                  fontSize: "1.5rem",
                  fontWeight: "bold",
                  color: stats.daysSinceLastBooking > 90 ? "#f97316" : "white",
                }}
              >
                {stats.daysSinceLastBooking} days
              </div>
            </div>
          </div>

          <div className={styles.tableContainer} style={{ padding: "24px" }}>
            <h3 style={{ marginBottom: "16px", color: "white" }}>
              Admin Internal Notes
            </h3>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Write internal notes about this customer (e.g. verified VIP, payment issues)..."
              style={{
                width: "100%",
                height: "120px",
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "white",
                borderRadius: "8px",
                padding: "12px",
                resize: "none",
              }}
            />
            <button
              className={styles.approveBtn}
              style={{ marginTop: "12px", width: "100%" }}
              onClick={saveNote}
            >
              Save Note
            </button>
          </div>
        </div>
      )}

      {toast && <Toast message={toast} onClose={() => setToast("")} />}
    </div>
  );
}

const MetricCard = ({ label, value, icon, color }: any) => (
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
