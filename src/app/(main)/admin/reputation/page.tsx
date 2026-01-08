"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

interface ReputationAlert {
  id: string;
  alertType: string;
  severity: string;
  message: string;
  details?: string;
  isResolved: boolean;
  resolvedAt?: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    customerTier: string;
    customerStatus: string;
    reputationScore: number;
    totalBookings: number;
    totalSpent: number;
  };
}

interface DashboardStats {
  totalAlerts: number;
  unresolvedAlerts: number;
  criticalAlerts: number;
  highAlerts: number;
  suspendedCustomers: number;
  warningCustomers: number;
  avgReputationScore: number;
}

const SEVERITY_COLORS: Record<string, string> = {
  CRITICAL: "#dc2626",
  HIGH: "#ea580c",
  MEDIUM: "#d97706",
  LOW: "#2563eb",
};

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "#10b981",
  WARNING: "#f59e0b",
  RESTRICTED: "#f97316",
  SUSPENDED: "#ef4444",
  BANNED: "#7f1d1d",
};

export default function AdminReputationDashboard() {
  const { status } = useSession();
  const router = useRouter();
  const [alerts, setAlerts] = useState<ReputationAlert[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unresolved" | "critical">(
    "unresolved",
  );
  const [selectedAlert, setSelectedAlert] = useState<ReputationAlert | null>(
    null,
  );
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/reputation?filter=${filter}`);
      const data = await res.json();
      if (data.success) {
        setAlerts(data.alerts || []);
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Error fetching reputation data:", error);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const resolveAlert = async (alertId: string, action: string) => {
    setProcessing(alertId);
    try {
      const res = await fetch("/api/admin/reputation/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId, action }),
      });
      const data = await res.json();
      if (data.success) {
        alert("Alert resolved successfully");
        fetchDashboardData();
        setSelectedAlert(null);
      } else {
        alert(data.error || "Failed to resolve alert");
      }
    } catch (error) {
      console.error("Error resolving alert:", error);
      alert("Error resolving alert");
    } finally {
      setProcessing(null);
    }
  };

  const updateCustomerStatus = async (userId: string, newStatus: string) => {
    setProcessing(userId);
    try {
      const res = await fetch("/api/admin/reputation/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        alert(`Customer status updated to ${newStatus}`);
        fetchDashboardData();
        setSelectedAlert(null);
      } else {
        alert(data.error || "Failed to update status");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Error updating status");
    } finally {
      setProcessing(null);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getTimeAgo = (dateString: string) => {
    const diff = Date.now() - new Date(dateString).getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    return "Just now";
  };

  if (status === "loading" || loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>🛡️ Reputation Management</h1>
        <p className={styles.subtitle}>
          Monitor and manage customer reputation alerts
        </p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className={styles.statsGrid}>
          <div className={`${styles.statCard} ${styles.critical}`}>
            <span className={styles.statIcon}>🚨</span>
            <div className={styles.statContent}>
              <span className={styles.statValue}>{stats.criticalAlerts}</span>
              <span className={styles.statLabel}>Critical Alerts</span>
            </div>
          </div>
          <div className={`${styles.statCard} ${styles.warning}`}>
            <span className={styles.statIcon}>⚠️</span>
            <div className={styles.statContent}>
              <span className={styles.statValue}>{stats.unresolvedAlerts}</span>
              <span className={styles.statLabel}>Unresolved</span>
            </div>
          </div>
          <div className={`${styles.statCard} ${styles.suspended}`}>
            <span className={styles.statIcon}>🚫</span>
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {stats.suspendedCustomers}
              </span>
              <span className={styles.statLabel}>Suspended</span>
            </div>
          </div>
          <div className={`${styles.statCard} ${styles.score}`}>
            <span className={styles.statIcon}>📊</span>
            <div className={styles.statContent}>
              <span className={styles.statValue}>
                {stats.avgReputationScore?.toFixed(0) || "-"}
              </span>
              <span className={styles.statLabel}>Avg Score</span>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className={styles.filters}>
        <button
          className={`${styles.filterBtn} ${filter === "all" ? styles.active : ""}`}
          onClick={() => setFilter("all")}
        >
          All Alerts
        </button>
        <button
          className={`${styles.filterBtn} ${filter === "unresolved" ? styles.active : ""}`}
          onClick={() => setFilter("unresolved")}
        >
          Unresolved
        </button>
        <button
          className={`${styles.filterBtn} ${filter === "critical" ? styles.active : ""}`}
          onClick={() => setFilter("critical")}
        >
          Critical Only
        </button>
      </div>

      {/* Alerts Table */}
      <div className={styles.tableContainer}>
        {alerts.length > 0 ? (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Severity</th>
                <th>Customer</th>
                <th>Alert Type</th>
                <th>Status</th>
                <th>Score</th>
                <th>Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {alerts.map((alert) => (
                <tr
                  key={alert.id}
                  className={alert.isResolved ? styles.resolved : ""}
                >
                  <td>
                    <span
                      className={styles.severityBadge}
                      style={{
                        backgroundColor: SEVERITY_COLORS[alert.severity],
                      }}
                    >
                      {alert.severity}
                    </span>
                  </td>
                  <td>
                    <div className={styles.customerInfo}>
                      <span className={styles.customerName}>
                        {alert.user.name || "Unknown"}
                      </span>
                      <span className={styles.customerEmail}>
                        {alert.user.email}
                      </span>
                    </div>
                  </td>
                  <td>{alert.alertType.replace(/_/g, " ")}</td>
                  <td>
                    <span
                      className={styles.statusBadge}
                      style={{
                        backgroundColor:
                          STATUS_COLORS[alert.user.customerStatus],
                      }}
                    >
                      {alert.user.customerStatus}
                    </span>
                  </td>
                  <td>
                    <span className={styles.score}>
                      {alert.user.reputationScore}/100
                    </span>
                  </td>
                  <td>{getTimeAgo(alert.createdAt)}</td>
                  <td>
                    <button
                      className={styles.viewBtn}
                      onClick={() => setSelectedAlert(alert)}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>✅</span>
            <p>No alerts found</p>
          </div>
        )}
      </div>

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <div
          className={styles.modalOverlay}
          onClick={() => setSelectedAlert(null)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Alert Details</h2>
              <button
                className={styles.closeBtn}
                onClick={() => setSelectedAlert(null)}
              >
                ×
              </button>
            </div>

            <div className={styles.modalContent}>
              <div className={styles.alertInfo}>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Severity:</span>
                  <span
                    className={styles.severityBadge}
                    style={{
                      backgroundColor: SEVERITY_COLORS[selectedAlert.severity],
                    }}
                  >
                    {selectedAlert.severity}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Type:</span>
                  <span>{selectedAlert.alertType.replace(/_/g, " ")}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>Time:</span>
                  <span>{formatDate(selectedAlert.createdAt)}</span>
                </div>
              </div>

              <div className={styles.messageBox}>
                <h4>Message</h4>
                <p>{selectedAlert.message}</p>
                {selectedAlert.details && (
                  <>
                    <h4>Details</h4>
                    <p>{selectedAlert.details}</p>
                  </>
                )}
              </div>

              <div className={styles.customerCard}>
                <h4>Customer Information</h4>
                <div className={styles.customerDetails}>
                  <p>
                    <strong>Name:</strong>{" "}
                    {selectedAlert.user.name || "Unknown"}
                  </p>
                  <p>
                    <strong>Email:</strong> {selectedAlert.user.email}
                  </p>
                  <p>
                    <strong>Phone:</strong> {selectedAlert.user.phone || "N/A"}
                  </p>
                  <p>
                    <strong>Tier:</strong> {selectedAlert.user.customerTier}
                  </p>
                  <p>
                    <strong>Status:</strong>
                    <span
                      className={styles.statusBadge}
                      style={{
                        backgroundColor:
                          STATUS_COLORS[selectedAlert.user.customerStatus],
                        marginLeft: "8px",
                      }}
                    >
                      {selectedAlert.user.customerStatus}
                    </span>
                  </p>
                  <p>
                    <strong>Reputation Score:</strong>{" "}
                    {selectedAlert.user.reputationScore}/100
                  </p>
                  <p>
                    <strong>Total Bookings:</strong>{" "}
                    {selectedAlert.user.totalBookings}
                  </p>
                  <p>
                    <strong>Total Spent:</strong> ₹
                    {selectedAlert.user.totalSpent.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className={styles.actionButtons}>
                <h4>Actions</h4>
                <div className={styles.btnGroup}>
                  {!selectedAlert.isResolved && (
                    <button
                      className={styles.resolveBtn}
                      onClick={() => resolveAlert(selectedAlert.id, "resolve")}
                      disabled={processing === selectedAlert.id}
                    >
                      ✅ Mark Resolved
                    </button>
                  )}
                  <button
                    className={styles.warnBtn}
                    onClick={() =>
                      updateCustomerStatus(selectedAlert.user.id, "WARNING")
                    }
                    disabled={
                      processing === selectedAlert.user.id ||
                      selectedAlert.user.customerStatus === "WARNING"
                    }
                  >
                    ⚠️ Issue Warning
                  </button>
                  <button
                    className={styles.restrictBtn}
                    onClick={() =>
                      updateCustomerStatus(selectedAlert.user.id, "RESTRICTED")
                    }
                    disabled={
                      processing === selectedAlert.user.id ||
                      selectedAlert.user.customerStatus === "RESTRICTED"
                    }
                  >
                    🚧 Restrict
                  </button>
                  <button
                    className={styles.suspendBtn}
                    onClick={() =>
                      updateCustomerStatus(selectedAlert.user.id, "SUSPENDED")
                    }
                    disabled={
                      processing === selectedAlert.user.id ||
                      selectedAlert.user.customerStatus === "SUSPENDED"
                    }
                  >
                    🚫 Suspend
                  </button>
                  {selectedAlert.user.customerStatus !== "ACTIVE" && (
                    <button
                      className={styles.activateBtn}
                      onClick={() =>
                        updateCustomerStatus(selectedAlert.user.id, "ACTIVE")
                      }
                      disabled={processing === selectedAlert.user.id}
                    >
                      ✅ Activate
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
