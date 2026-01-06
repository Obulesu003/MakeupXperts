"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./page.module.css";
import Toast from "@/components/Toast";

export default function EarningsDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState("");
  const [hasBankDetails, setHasBankDetails] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (session?.user.role === "ARTIST") {
      fetchEarnings();
      checkBankDetails();
    }
  }, [status, session]);

  const fetchEarnings = async () => {
    try {
      const res = await fetch("/api/earnings");
      if (res.ok) {
        const jsonData = await res.json();
        setData(jsonData);
      }
    } catch (error) {
      console.error("Failed to fetch earnings");
    } finally {
      setLoading(false);
    }
  };

  const checkBankDetails = async () => {
    try {
      const res = await fetch("/api/artist/bank-details");
      if (res.ok) {
        const data = await res.json();
        setHasBankDetails(data.hasDetails);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePayout = async () => {
    if (!hasBankDetails) {
      setToastMessage("Please add your bank details in Settings first");
      setShowToast(true);
      return;
    }

    const amount = parseFloat(payoutAmount);
    if (!amount || amount < 500) {
      setToastMessage("Minimum payout amount is ₹500");
      setShowToast(true);
      return;
    }

    if (amount > (data?.summary?.pendingPayout || 0)) {
      setToastMessage("Insufficient balance for this payout request");
      setShowToast(true);
      return;
    }

    try {
      const res = await fetch("/api/artist/payouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount }),
      });

      if (res.ok) {
        setToastMessage(
          "Payout request submitted! Admin will process within 2-3 business days.",
        );
        setShowToast(true);
        setShowPayoutModal(false);
        setPayoutAmount("");
        fetchEarnings(); // Refresh data
      } else {
        const err = await res.json();
        setToastMessage(err.error || "Failed to request payout");
        setShowToast(true);
      }
    } catch (error) {
      setToastMessage("Failed to request payout");
      setShowToast(true);
    }
  };

  if (loading) return <div className={styles.loading}>Loading earnings...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Earnings Dashboard</h1>
        <button onClick={() => router.back()} className={styles.backButton}>
          Back
        </button>
      </header>

      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <h3>Total Earnings</h3>
          <p className={styles.amount}>
            ₹{data?.summary.totalEarnings.toLocaleString()}
          </p>
        </div>
        <div className={styles.statCard}>
          <h3>Pending Payout</h3>
          <p className={styles.amount}>
            ₹{data?.summary.pendingPayout.toLocaleString()}
          </p>
          <button
            className={styles.payoutBtn}
            onClick={() => setShowPayoutModal(true)}
          >
            Request Payout
          </button>
        </div>
        <div className={styles.statCard}>
          <h3>Completed Bookings</h3>
          <p className={styles.number}>{data?.summary.completedBookings}</p>
        </div>
      </div>

      <div className={styles.transactionsSection}>
        <h2>Transaction History</h2>
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Date</th>
                <th>Service</th>
                <th>Booking Amount</th>
                <th>Your Earnings (80%)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data?.transactions.map((t: any) => (
                <tr key={t.id}>
                  <td>{new Date(t.date).toLocaleDateString()}</td>
                  <td>{t.service}</td>
                  <td>₹{t.amount}</td>
                  <td className={styles.earning}>₹{t.earnings}</td>
                  <td>
                    <span className={styles.statusBadge}>{t.status}</span>
                  </td>
                </tr>
              ))}
              {data?.transactions.length === 0 && (
                <tr>
                  <td colSpan={5} className={styles.empty}>
                    No transactions yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payout Request Modal */}
      {showPayoutModal && (
        <div
          className={styles.modalOverlay}
          onClick={() => setShowPayoutModal(false)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3>💰 Request Payout</h3>
            <p>
              Available Balance:{" "}
              <strong>
                ₹{data?.summary?.pendingPayout?.toLocaleString() || 0}
              </strong>
            </p>

            {!hasBankDetails && (
              <div className={styles.warning}>
                ⚠️ Please add your bank details in{" "}
                <a href="/artist/settings">Settings</a> first.
              </div>
            )}

            <div className={styles.formGroup}>
              <label>Payout Amount (min ₹500)</label>
              <input
                type="number"
                value={payoutAmount}
                onChange={(e) => setPayoutAmount(e.target.value)}
                placeholder="Enter amount"
                min="500"
                max={data?.summary?.pendingPayout || 0}
              />
            </div>

            <div className={styles.modalActions}>
              <button
                className={styles.cancelBtn}
                onClick={() => setShowPayoutModal(false)}
              >
                Cancel
              </button>
              <button
                className={styles.submitBtn}
                onClick={handlePayout}
                disabled={!hasBankDetails || !payoutAmount}
              >
                Submit Request
              </button>
            </div>
          </div>
        </div>
      )}

      {showToast && (
        <Toast
          message={toastMessage}
          type="success"
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
