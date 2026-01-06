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
  transactionId: string | null;
  notes: string | null;
  requestedAt: string;
  processedAt: string | null;
  payoutType: string;
  isEmergency: boolean;
  urgencyReason: string | null;
  artist: {
    id: string;
    fullName: string;
    phone: string;
    bankDetails: {
      accountHolderName: string;
      accountNumber: string;
      bankName: string;
      ifscCode: string;
      upiId: string | null;
    } | null;
  };
};

type Summary = {
  pending: { count: number; amount: number };
  processing: { count: number; amount: number };
  completed: { count: number; amount: number };
  rejected: { count: number; amount: number };
};

export default function AdminPayoutsPage() {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [selectedPayout, setSelectedPayout] = useState<Payout | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Form state for payment recording
  const [transactionId, setTransactionId] = useState("");
  const [notes, setNotes] = useState("");

  // Import modal state
  const [showImport, setShowImport] = useState(false);
  const [importData, setImportData] = useState("");
  const [importing, setImporting] = useState(false);
  const [importResults, setImportResults] = useState<any>(null);

  const fetchPayouts = async () => {
    setLoading(true);
    try {
      let url = "/api/admin/payouts";
      if (filter) url += `?status=${filter}`;

      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        setPayouts(data.payouts);
        setSummary(data.summary);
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
  }, [fetchPayouts, filter]);

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    setProcessingId(id);
    try {
      const body: any = { id, status: newStatus };
      if (newStatus === "COMPLETED" && transactionId) {
        body.transactionId = transactionId;
      }
      if (notes) {
        body.notes = notes;
      }

      const res = await fetch("/api/admin/payouts", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        setToastMsg(`Payout marked as ${newStatus}`);
        setShowToast(true);
        fetchPayouts();
        setSelectedPayout(null);
        setTransactionId("");
        setNotes("");
      }
    } catch (e) {
      console.error(e);
      setToastMsg("Failed to update payout");
      setShowToast(true);
    } finally {
      setProcessingId(null);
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

  // Parse CSV-like bank statement data and import
  const handleImport = async () => {
    if (!importData.trim()) return;

    setImporting(true);
    setImportResults(null);

    try {
      // Parse simple format: each line is "amount,reference,description"
      const lines = importData.trim().split("\n");
      const transactions = lines
        .filter((line) => line.trim())
        .map((line) => {
          const parts = line.split(",").map((p) => p.trim());
          return {
            amount: parseFloat(parts[0]) || 0,
            reference: parts[1] || "",
            description: parts[2] || "",
          };
        })
        .filter((t) => t.amount > 0);

      if (transactions.length === 0) {
        setToastMsg("No valid transactions found");
        setShowToast(true);
        setImporting(false);
        return;
      }

      const res = await fetch("/api/admin/payouts/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactions, autoApply: true }),
      });

      if (res.ok) {
        const data = await res.json();
        setImportResults(data.summary);
        setToastMsg(
          `Imported: ${data.summary.autoApplied} payouts matched and completed`,
        );
        setShowToast(true);
        fetchPayouts();
      }
    } catch (e) {
      console.error(e);
      setToastMsg("Import failed");
      setShowToast(true);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h1>Payout Management</h1>
          <p>Process artist payout requests and record payments</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            className={styles.importBtn}
            onClick={() => setShowImport(true)}
          >
            📥 Import Statement
          </button>
          <Link href="/admin" className={styles.backBtn}>
            ← Back to Admin
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className={styles.summaryCards}>
          <div
            className={styles.summaryCard}
            style={{ borderColor: "#f59e0b" }}
          >
            <span className={styles.summaryLabel}>Pending</span>
            <span className={styles.summaryCount}>{summary.pending.count}</span>
            <span className={styles.summaryAmount}>
              ₹{summary.pending.amount.toLocaleString()}
            </span>
          </div>
          <div
            className={styles.summaryCard}
            style={{ borderColor: "#3b82f6" }}
          >
            <span className={styles.summaryLabel}>Processing</span>
            <span className={styles.summaryCount}>
              {summary.processing.count}
            </span>
            <span className={styles.summaryAmount}>
              ₹{summary.processing.amount.toLocaleString()}
            </span>
          </div>
          <div
            className={styles.summaryCard}
            style={{ borderColor: "#22c55e" }}
          >
            <span className={styles.summaryLabel}>Completed</span>
            <span className={styles.summaryCount}>
              {summary.completed.count}
            </span>
            <span className={styles.summaryAmount}>
              ₹{summary.completed.amount.toLocaleString()}
            </span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className={styles.filters}>
        <div className={styles.tabs}>
          <button
            className={filter === "" ? styles.active : ""}
            onClick={() => setFilter("")}
          >
            All
          </button>
          <button
            className={filter === "PENDING" ? styles.active : ""}
            onClick={() => setFilter("PENDING")}
          >
            Pending
          </button>
          <button
            className={filter === "PROCESSING" ? styles.active : ""}
            onClick={() => setFilter("PROCESSING")}
          >
            Processing
          </button>
          <button
            className={filter === "EMERGENCY" ? styles.active : ""}
            onClick={() => setFilter("EMERGENCY")}
            style={{ color: filter === "EMERGENCY" ? "#fff" : "#ef4444", fontWeight: 600, display: "flex", alignItems: "center", gap: "4px" }}
          >
            <Icons.Warning size={14} /> Urgent
          </button>
          <button
            className={filter === "COMPLETED" ? styles.active : ""}
            onClick={() => setFilter("COMPLETED")}
          >
            Completed
          </button>
        </div>
      </div>

      {/* Payouts Table */}
      {loading ? (
        <div className={styles.loading}>Loading payouts...</div>
      ) : payouts.length === 0 ? (
        <div className={styles.empty}>
          <Icons.Wallet
            size={48}
            style={{ opacity: 0.2, marginBottom: "1rem" }}
          />
          <p>No payouts found</p>
        </div>
      ) : (
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Artist</th>
                <th>Bank Details</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Requested</th>
                <th>UTR / Ref</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payouts.map((payout) => (
                <tr key={payout.id}>
                  <td>
                    <div className={styles.artistInfo}>
                      <strong>{payout.artist.fullName}</strong>
                      <span>{payout.artist.phone}</span>
                    </div>
                  </td>
                  <td>
                    {payout.artist.bankDetails ? (
                      <div className={styles.bankInfo}>
                        <span>{payout.artist.bankDetails.bankName}</span>
                        <span>
                          A/C: ****
                          {payout.artist.bankDetails.accountNumber.slice(-4)}
                        </span>
                        {payout.artist.bankDetails.upiId && (
                          <span>UPI: {payout.artist.bankDetails.upiId}</span>
                        )}
                      </div>
                    ) : (
                      <span style={{ color: "#ef4444" }}>No bank details</span>
                    )}
                  </td>
                  <td>
                    <strong style={{ fontSize: "1.1rem" }}>
                      ₹{payout.amount.toLocaleString()}
                    </strong>
                  </td>
                  <td>
                    <span
                      className={styles.badge}
                      style={{
                        background: statusColors[payout.status] || "#6b7280",
                      }}
                    >
                      {payout.status}
                    </span>
                  </td>
                  <td>{formatDate(payout.requestedAt)}</td>
                  <td>
                    {payout.transactionId || (
                      <span style={{ color: "var(--color-white-muted)" }}>
                        -
                      </span>
                    )}
                  </td>
                  <td>
                    <div className={styles.actions}>
                      {payout.status === "PENDING" && (
                        <>
                          <button
                            className={styles.processBtn}
                            onClick={() =>
                              handleStatusUpdate(payout.id, "PROCESSING")
                            }
                            disabled={processingId === payout.id}
                          >
                            Start Processing
                          </button>
                        </>
                      )}

                      {payout.status === "PROCESSING" && (
                        <button
                          className={styles.completeBtn}
                          onClick={() => setSelectedPayout(payout)}
                        >
                          Record Payment
                        </button>
                      )}

                      {payout.status === "COMPLETED" && (
                        <span style={{ color: "#22c55e" }}>✓ Done</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Record Payment Modal */}
      {selectedPayout && (
        <div
          className={styles.modalOverlay}
          onClick={() => setSelectedPayout(null)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <h3>Record Payment</h3>
            <p>
              Artist: <strong>{selectedPayout.artist.fullName}</strong>
            </p>
            <p>
              Amount: <strong>₹{selectedPayout.amount.toLocaleString()}</strong>
            </p>

            {selectedPayout.artist.bankDetails && (
              <div className={styles.bankCard}>
                <p>
                  <strong>{selectedPayout.artist.bankDetails.bankName}</strong>
                </p>
                <p>A/C: {selectedPayout.artist.bankDetails.accountNumber}</p>
                <p>IFSC: {selectedPayout.artist.bankDetails.ifscCode}</p>
                <p>
                  Name: {selectedPayout.artist.bankDetails.accountHolderName}
                </p>
                {selectedPayout.artist.bankDetails.upiId && (
                  <p>UPI: {selectedPayout.artist.bankDetails.upiId}</p>
                )}
              </div>
            )}

            <div className={styles.formGroup}>
              <label>Transaction ID / UTR *</label>
              <input
                type="text"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                placeholder="Enter bank reference number"
              />
            </div>

            <div className={styles.formGroup}>
              <label>Notes (optional)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Any additional notes..."
                rows={2}
              />
            </div>

            <div className={styles.modalActions}>
              <button
                className={styles.cancelBtn}
                onClick={() => setSelectedPayout(null)}
              >
                Cancel
              </button>
              <button
                className={styles.completeBtn}
                onClick={() =>
                  handleStatusUpdate(selectedPayout.id, "COMPLETED")
                }
                disabled={!transactionId || processingId === selectedPayout.id}
              >
                {processingId === selectedPayout.id
                  ? "Saving..."
                  : "Mark as Paid"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Bank Statement Modal */}
      {showImport && (
        <div
          className={styles.modalOverlay}
          onClick={() => {
            setShowImport(false);
            setImportResults(null);
          }}
        >
          <div
            className={styles.modal}
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "600px" }}
          >
            <h3>📥 Import Bank Statement</h3>
            <p
              style={{
                color: "var(--color-white-muted)",
                marginBottom: "1rem",
              }}
            >
              Paste your bank transactions in CSV format (one per line):
              <br />
              <code style={{ fontSize: "0.85rem" }}>
                amount, UTR/Reference, description
              </code>
            </p>

            <div className={styles.formGroup}>
              <label>Bank Transactions</label>
              <textarea
                value={importData}
                onChange={(e) => setImportData(e.target.value)}
                placeholder={`5000, UTR123456789, NEFT to Meera Kapoor
3500, REF987654321, UPI payment
8000, TXN456789123, IMPS transfer`}
                rows={6}
                style={{ fontFamily: "monospace", fontSize: "0.9rem" }}
              />
            </div>

            {importResults && (
              <div className={styles.importResults}>
                <p>
                  ✓ <strong>{importResults.autoApplied}</strong> payouts
                  auto-matched and completed
                </p>
                <p>
                  ⚠ <strong>{importResults.matchedLow}</strong> need manual
                  review
                </p>
                <p>
                  ✗ <strong>{importResults.unmatched}</strong> no match found
                </p>
              </div>
            )}

            <div className={styles.modalActions}>
              <button
                className={styles.cancelBtn}
                onClick={() => {
                  setShowImport(false);
                  setImportResults(null);
                  setImportData("");
                }}
              >
                Close
              </button>
              <button
                className={styles.processBtn}
                onClick={handleImport}
                disabled={importing || !importData.trim()}
              >
                {importing ? "Processing..." : "Import & Match"}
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
