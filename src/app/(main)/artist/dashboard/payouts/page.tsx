"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import { Icons } from "@/components/Icons";
import Toast from "@/components/Toast";

type Payout = {
  id: string;
  amount: number;
  status: string;
  payoutType: string;
  isEmergency: boolean;
  urgencyReason: string | null;
  transactionId: string | null;
  requestedAt: string;
  processedAt: string | null;
};

export default function ArtistPayoutsPage() {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [hasPendingEmergency, setHasPendingEmergency] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("");
  
  // Emergency withdrawal modal
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [emergencyAmount, setEmergencyAmount] = useState("");
  const [emergencyReason, setEmergencyReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  
  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const fetchPayouts = async () => {
    setLoading(true);
    try {
      let url = "/api/artist/payouts/emergency";
      if (filter) url += `?type=${filter}`;

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setPayouts(data.payouts || []);
        setWalletBalance(data.walletBalance || 0);
        setHasPendingEmergency(data.hasPendingEmergency || false);
      }
    } catch (e) {
      console.error(e);
      setToastMsg("Failed to load payouts");
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayouts();
  }, [filter]);

  const handleEmergencyRequest = async () => {
    const amount = parseFloat(emergencyAmount);
    if (!amount || amount <= 0) {
      setToastMsg("Please enter a valid amount");
      setShowToast(true);
      return;
    }
    if (amount > walletBalance) {
      setToastMsg(`Amount exceeds wallet balance (₹${Number(walletBalance).toFixed(2)})`);
      setShowToast(true);
      return;
    }
    if (emergencyReason.trim().length < 10) {
      setToastMsg("Please provide a reason (min 10 characters)");
      setShowToast(true);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/artist/payouts/emergency", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, reason: emergencyReason }),
      });

      const data = await res.json();
      if (res.ok) {
        setToastMsg("Emergency withdrawal request submitted! Admin will review within 10 minutes.");
        setShowToast(true);
        setShowEmergencyModal(false);
        setEmergencyAmount("");
        setEmergencyReason("");
        fetchPayouts();
      } else {
        setToastMsg(data.error || "Failed to submit request");
        setShowToast(true);
      }
    } catch (e) {
      setToastMsg("Network error. Please try again.");
      setShowToast(true);
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const statusColors: Record<string, string> = {
    PENDING: "#f59e0b",
    PROCESSING: "#3b82f6",
    COMPLETED: "#22c55e",
    REJECTED: "#ef4444",
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>My Payouts</h1>
          <p>View your earnings and request withdrawals</p>
        </div>
        <Link href="/artist/dashboard" className={styles.backBtn}>
          ← Back to Dashboard
        </Link>
      </div>

      {/* Wallet Card */}
      <div className={styles.walletCard}>
        <div className={styles.walletInfo}>
          <span className={styles.walletLabel}>Wallet Balance</span>
          <span className={styles.walletAmount}>₹{walletBalance.toLocaleString("en-IN")}</span>
        </div>
        <button
          className={styles.emergencyBtn}
          onClick={() => setShowEmergencyModal(true)}
          disabled={hasPendingEmergency || walletBalance <= 0}
        >
          <Icons.Warning size={16} style={{ marginRight: "6px" }} /> Urgent Withdrawal
        </button>
        {hasPendingEmergency && (
          <span className={styles.pendingNote}>
            You have a pending emergency request
          </span>
        )}
      </div>

      {/* Info Card */}
      <div className={styles.infoCard}>
        <Icons.Info size={20} style={{ color: "#3b82f6", flexShrink: 0 }} />
        <div>
          <strong>How Payouts Work:</strong>
          <ul>
            <li><strong>Weekly:</strong> Earnings are automatically transferred to your bank account every Monday (7 days after booking completion).</li>
            <li><strong>Emergency:</strong> Need funds urgently? Request an emergency withdrawal and admin will approve within 10 minutes.</li>
          </ul>
        </div>
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        <button
          className={filter === "" ? styles.active : ""}
          onClick={() => setFilter("")}
        >
          All
        </button>
        <button
          className={filter === "WEEKLY" ? styles.active : ""}
          onClick={() => setFilter("WEEKLY")}
        >
          Weekly
        </button>
        <button
          className={filter === "EMERGENCY" ? styles.active : ""}
          onClick={() => setFilter("EMERGENCY")}
        >
          Emergency
        </button>
      </div>

      {/* Payouts List */}
      {loading ? (
        <div className={styles.loading}>Loading payouts...</div>
      ) : payouts.length === 0 ? (
        <div className={styles.empty}>
          <Icons.Wallet size={48} style={{ opacity: 0.3 }} />
          <p>No payouts yet</p>
          <span>Your completed bookings will show up here</span>
        </div>
      ) : (
        <div className={styles.payoutsList}>
          {payouts.map((payout) => (
            <div key={payout.id} className={styles.payoutCard}>
              <div className={styles.payoutHeader}>
                <span className={styles.amount}>₹{payout.amount.toLocaleString("en-IN")}</span>
                <span
                  className={styles.status}
                  style={{ backgroundColor: statusColors[payout.status] || "#666" }}
                >
                  {payout.status}
                </span>
              </div>
              <div className={styles.payoutMeta}>
                <span className={styles.type}>
                  {payout.isEmergency ? (
                    <><Icons.Warning size={14} style={{ marginRight: "4px", color: "#ef4444" }} /> Urgent</>
                  ) : (
                    <><Icons.Schedule size={14} style={{ marginRight: "4px" }} /> Weekly</>
                  )}
                </span>
                <span className={styles.date}>{formatDate(payout.requestedAt)}</span>
              </div>
              {payout.urgencyReason && (
                <p className={styles.reason}>Reason: {payout.urgencyReason}</p>
              )}
              {payout.transactionId && (
                <p className={styles.txn}>UTR: {payout.transactionId}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Emergency Modal */}
      {showEmergencyModal && (
        <div className={styles.modalOverlay} onClick={() => setShowEmergencyModal(false)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h2><Icons.Warning size={20} style={{ marginRight: "8px", color: "#ef4444" }} /> Urgent Withdrawal</h2>
            <p>Request urgent payout from your wallet balance.</p>
            
            <div className={styles.formGroup}>
              <label>Amount (Max: ₹{walletBalance.toLocaleString("en-IN")})</label>
              <input
                type="number"
                value={emergencyAmount}
                onChange={(e) => setEmergencyAmount(e.target.value)}
                placeholder="Enter amount"
                max={walletBalance}
              />
            </div>

            <div className={styles.formGroup}>
              <label>Reason for Emergency *</label>
              <textarea
                value={emergencyReason}
                onChange={(e) => setEmergencyReason(e.target.value)}
                placeholder="Please explain why you need this urgently (min 10 characters)"
                rows={3}
              />
            </div>

            <div className={styles.modalActions}>
              <button
                className={styles.cancelBtn}
                onClick={() => setShowEmergencyModal(false)}
              >
                Cancel
              </button>
              <button
                className={styles.submitBtn}
                onClick={handleEmergencyRequest}
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Request Withdrawal"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showToast && (
        <Toast message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </div>
  );
}
