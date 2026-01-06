"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

interface Booking {
  id: string;
  date: string;
  time: string;
  status: string;
  customer: {
    id: string;
    name: string;
    email: string;
    tier: string;
    status: string;
    reputationScore: number;
  };
  riskLevel?: string;
  service?: string;
  amount?: number;
}

interface RiskProfile {
  riskLevel: string;
  riskScore: number;
  canBook: boolean;
  warnings: string[];
  recommendations: string[];
  factors: {
    factor: string;
    severity: string;
    description: string;
  }[];
}

const RISK_COLORS: Record<string, string> = {
  LOW: "#10b981",
  MEDIUM: "#f59e0b",
  HIGH: "#f97316",
  CRITICAL: "#ef4444",
};

const STATUS_COLORS: Record<string, string> = {
  ACTIVE: "#10b981",
  WARNING: "#f59e0b",
  RESTRICTED: "#f97316",
  SUSPENDED: "#ef4444",
};

export default function ArtistCustomersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState<string | null>(null);
  const [customerRisk, setCustomerRisk] = useState<RiskProfile | null>(null);
  const [loadingRisk, setLoadingRisk] = useState(false);
  const [showComplaintModal, setShowComplaintModal] = useState(false);
  const [complaintData, setComplaintData] = useState({
    customerId: "",
    bookingId: "",
    complaintType: "",
    description: "",
    severity: "MEDIUM",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await fetch("/api/artist/bookings?status=pending");
      const data = await res.json();
      if (data.success) {
        setBookings(data.bookings || []);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerRisk = async (customerId: string) => {
    setLoadingRisk(true);
    setSelectedCustomer(customerId);
    try {
      const res = await fetch(`/api/artist/customer-risk/${customerId}`);
      const data = await res.json();
      if (data.success) {
        setCustomerRisk(data.riskProfile);
      }
    } catch (error) {
      console.error("Error fetching customer risk:", error);
    } finally {
      setLoadingRisk(false);
    }
  };

  const declineBooking = async (bookingId: string) => {
    const reason = prompt("Please provide a reason for declining:");
    if (!reason) return;

    try {
      const res = await fetch("/api/artist/bookings/decline", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, reason }),
      });
      const data = await res.json();
      if (data.success) {
        alert("Booking declined successfully");
        fetchBookings();
      } else {
        alert(data.error || "Failed to decline booking");
      }
    } catch (error) {
      console.error("Error declining booking:", error);
      alert("Error declining booking");
    }
  };

  const openComplaintModal = (customerId: string, bookingId: string) => {
    setComplaintData({
      customerId,
      bookingId,
      complaintType: "",
      description: "",
      severity: "MEDIUM",
    });
    setShowComplaintModal(true);
  };

  const submitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/artist/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(complaintData),
      });
      const data = await res.json();
      if (data.success) {
        alert("Complaint submitted successfully. Admin has been notified.");
        setShowComplaintModal(false);
      } else {
        alert(data.error || "Failed to submit complaint");
      }
    } catch (error) {
      console.error("Error submitting complaint:", error);
      alert("Error submitting complaint");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (status === "loading" || loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading bookings...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>🛡️ Customer Management</h1>
        <p className={styles.subtitle}>
          View customer risk profiles and manage bookings
        </p>
      </div>

      {/* Info Banner */}
      <div className={styles.infoBanner}>
        <span className={styles.infoIcon}>ℹ️</span>
        <p>
          Click on any customer to view their risk profile. You can decline
          bookings from high-risk customers or file complaints about problematic
          behavior.
        </p>
      </div>

      {/* Pending Bookings */}
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>📅 Pending Bookings</h2>

        {bookings.length > 0 ? (
          <div className={styles.bookingsList}>
            {bookings.map((booking) => (
              <div key={booking.id} className={styles.bookingCard}>
                <div className={styles.bookingHeader}>
                  <div className={styles.customerInfo}>
                    <span className={styles.customerName}>
                      {booking.customer.name || "Anonymous"}
                    </span>
                    <span className={styles.customerEmail}>
                      {booking.customer.email}
                    </span>
                  </div>
                  <div className={styles.customerBadges}>
                    <span
                      className={styles.tierBadge}
                      style={{ backgroundColor: "#667eea" }}
                    >
                      {booking.customer.tier}
                    </span>
                    <span
                      className={styles.statusBadge}
                      style={{
                        backgroundColor: STATUS_COLORS[booking.customer.status],
                      }}
                    >
                      {booking.customer.status}
                    </span>
                    <span className={styles.scoreBadge}>
                      ⭐ {booking.customer.reputationScore}
                    </span>
                  </div>
                </div>

                <div className={styles.bookingDetails}>
                  <p>
                    📅 {formatDate(booking.date)} at {booking.time}
                  </p>
                  {booking.service && <p>💆 {booking.service}</p>}
                  {booking.amount && (
                    <p>💰 ₹{booking.amount.toLocaleString()}</p>
                  )}
                </div>

                <div className={styles.bookingActions}>
                  <button
                    className={styles.viewRiskBtn}
                    onClick={() => fetchCustomerRisk(booking.customer.id)}
                  >
                    🔍 View Risk
                  </button>
                  <button
                    className={styles.complaintBtn}
                    onClick={() =>
                      openComplaintModal(booking.customer.id, booking.id)
                    }
                  >
                    ⚠️ File Complaint
                  </button>
                  <button
                    className={styles.declineBtn}
                    onClick={() => declineBooking(booking.id)}
                  >
                    ❌ Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <p>No pending bookings</p>
          </div>
        )}
      </div>

      {/* Customer Risk Modal */}
      {selectedCustomer && (
        <div
          className={styles.modalOverlay}
          onClick={() => setSelectedCustomer(null)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Customer Risk Profile</h2>
              <button
                className={styles.closeBtn}
                onClick={() => setSelectedCustomer(null)}
              >
                ×
              </button>
            </div>

            <div className={styles.modalContent}>
              {loadingRisk ? (
                <div className={styles.loadingState}>
                  <div className={styles.spinner}></div>
                  <p>Analyzing customer...</p>
                </div>
              ) : customerRisk ? (
                <>
                  <div className={styles.riskHeader}>
                    <div
                      className={styles.riskLevel}
                      style={{
                        backgroundColor: RISK_COLORS[customerRisk.riskLevel],
                      }}
                    >
                      {customerRisk.riskLevel} RISK
                    </div>
                    <div className={styles.riskScore}>
                      Score: {customerRisk.riskScore}/100
                    </div>
                  </div>

                  {!customerRisk.canBook && (
                    <div className={styles.alertBox}>
                      🚫 This customer cannot book. Account is suspended or
                      banned.
                    </div>
                  )}

                  {customerRisk.warnings.length > 0 && (
                    <div className={styles.warningsSection}>
                      <h4>⚠️ Warnings</h4>
                      <ul>
                        {customerRisk.warnings.map((warning, i) => (
                          <li key={i}>{warning}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {customerRisk.recommendations.length > 0 && (
                    <div className={styles.recommendationsSection}>
                      <h4>💡 Recommendations</h4>
                      <ul>
                        {customerRisk.recommendations.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className={styles.factorsSection}>
                    <h4>📊 Risk Factors</h4>
                    {customerRisk.factors.map((factor, i) => (
                      <div key={i} className={styles.factorItem}>
                        <span
                          className={`${styles.factorSeverity} ${styles[factor.severity.toLowerCase()]}`}
                        >
                          {factor.severity}
                        </span>
                        <span className={styles.factorDescription}>
                          {factor.description}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p>Failed to load risk profile</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Complaint Modal */}
      {showComplaintModal && (
        <div
          className={styles.modalOverlay}
          onClick={() => setShowComplaintModal(false)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>File Complaint</h2>
              <button
                className={styles.closeBtn}
                onClick={() => setShowComplaintModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={submitComplaint} className={styles.form}>
              <div className={styles.formGroup}>
                <label>Complaint Type *</label>
                <select
                  value={complaintData.complaintType}
                  onChange={(e) =>
                    setComplaintData({
                      ...complaintData,
                      complaintType: e.target.value,
                    })
                  }
                  required
                >
                  <option value="">Select a type</option>
                  <option value="NO_SHOW">No Show</option>
                  <option value="LATE_CANCELLATION">Late Cancellation</option>
                  <option value="RUDE_BEHAVIOR">Rude Behavior</option>
                  <option value="HARASSMENT">Harassment</option>
                  <option value="PAYMENT_ISSUE">Payment Issue</option>
                  <option value="UNREASONABLE_DEMANDS">
                    Unreasonable Demands
                  </option>
                  <option value="VERBAL_ABUSE">Verbal Abuse</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Severity</label>
                <select
                  value={complaintData.severity}
                  onChange={(e) =>
                    setComplaintData({
                      ...complaintData,
                      severity: e.target.value,
                    })
                  }
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Description *</label>
                <textarea
                  value={complaintData.description}
                  onChange={(e) =>
                    setComplaintData({
                      ...complaintData,
                      description: e.target.value,
                    })
                  }
                  required
                  placeholder="Describe what happened..."
                  rows={4}
                />
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={() => setShowComplaintModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Complaint"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
