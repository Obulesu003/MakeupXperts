"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./page.module.css";
import Toast from "@/components/Toast";
import { Icons } from "@/components/Icons";

export default function ArtistSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    accountHolderName: "",
    accountNumber: "",
    confirmAccountNumber: "", // Added for validation
    bankName: "",
    ifscCode: "",
    branchName: "",
    upiId: "",
  });
  const [isVerified, setIsVerified] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      // SECURITY: Access masked bank details endpoint
      const res = await fetch("/api/artist/bank-details");
      if (res.ok) {
        const data = await res.json();
        // Pre-fill if detailed data exists
        if (data.bankDetails) {
          const bd = data.bankDetails;
          setFormData({
            accountHolderName: bd.accountHolderName || "",
            accountNumber: bd.accountNumber || "", // Masked: XXXX1234
            confirmAccountNumber: bd.accountNumber || "", // Pre-fill with mask
            bankName: bd.bankName || "",
            ifscCode: bd.ifscCode || "",
            branchName: bd.branchName || "",
            upiId: bd.upiId || "",
          });
          setIsVerified(bd.isVerified);
        }
      }
    } catch (e) {
      console.error(e);
      setToast("Error fetching settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    // Basic validation
    if (formData.accountNumber !== formData.confirmAccountNumber) {
       setToast("Account numbers do not match");
       setSaving(false);
       return;
    }

    // Check if user is trying to submit the masked number
    if (formData.accountNumber.includes("XXXX")) {
      // If it's masked, and they haven't changed it, we might be OK depending on backend
      // But usually, backend needs full number to update.
      // If user didn't change it, we shouldn't send it? 
      // Actually, standard practice: If masked, clear it on focus or require re-entry to change.
      // For now, if it contains XXXX, we assume they didn't change it. 
      // Ideally, the backend upsert should handle partial updates, but Zod schema requires full number.
      setToast("Please re-enter full Account Number to update details.");
      setSaving(false);
      return;
    }

    if (!formData.accountNumber.match(/^\d{9,18}$/)) {
      setToast("Invalid Account Number format");
      setSaving(false);
      return;
    }

    try {
      const res = await fetch("/api/artist/bank-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setToast("Banking details saved successfully");
        setIsVerified(false); // Verification resets on update usually
        // Refresh to get masked version back
        fetchSettings();
      } else {
        throw new Error(data.error || "Failed to save");
      }
    } catch (e: any) {
      setToast(e.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return <div className="p-8 text-center">Loading Settings...</div>;

  return (
    <div className={styles.container}>
      <Link href="/dashboard" className={styles.backLink}>← Back to Dashboard</Link>
      <h1 className={styles.title}>Settings & Payouts</h1>
      <p className={styles.subtitle}>
        Manage your bank details to receive payouts automatically.
      </p>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.iconBox}>
            <Icons.Wallet size={24} />
          </div>
          <div>
            <h2>Bank Account Details</h2>
            <p>Your earnings will be transferred to this account. {isVerified ? <span className="text-green-500 font-bold">(Verified)</span> : <span className="text-yellow-500">(Pending Verification)</span>}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label>Account Holder Name *</label>
            <input
              type="text"
              value={formData.accountHolderName}
              onChange={(e) =>
                setFormData({ ...formData, accountHolderName: e.target.value })
              }
              placeholder="e.g. Rahul Kumar"
              required
            />
          </div>

          <div className={styles.row}>
            <div className={styles.formGroup}>
              <label>Account Number *</label>
              <input
                type="text"
                value={formData.accountNumber}
                onChange={(e) =>
                  setFormData({ ...formData, accountNumber: e.target.value })
                }
                placeholder="Enter Account No."
                required
              />
            </div>
            <div className={styles.formGroup}>
              <label>Confirm Account Number *</label>
              <input
                type="text"
                value={formData.confirmAccountNumber}
                onChange={(e) =>
                  setFormData({ ...formData, confirmAccountNumber: e.target.value })
                }
                placeholder="Re-enter Account No."
                required
              />
            </div>
          </div>
          
          <div className={styles.row}>
            <div className={styles.formGroup}>
              <label>IFSC Code *</label>
              <input
                type="text"
                value={formData.ifscCode}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    ifscCode: e.target.value.toUpperCase(),
                  })
                }
                placeholder="e.g. HDFC0001234"
                required
                maxLength={11}
              />
            </div>
             <div className={styles.formGroup}>
              <label>Bank Name *</label>
              <input
                type="text"
                value={formData.bankName}
                onChange={(e) =>
                  setFormData({ ...formData, bankName: e.target.value })
                }
                placeholder="e.g. HDFC Bank"
                required
              />
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.formGroup}>
              <label>Branch Name (Optional)</label>
              <input
                type="text"
                value={formData.branchName}
                onChange={(e) =>
                  setFormData({ ...formData, branchName: e.target.value })
                }
                placeholder="e.g. Indiranagar Branch"
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>UPI ID (Optional)</label>
            <input
              type="text"
              value={formData.upiId}
              onChange={(e) =>
                setFormData({ ...formData, upiId: e.target.value })
              }
              placeholder="e.g. rahul@okhdfcbank"
            />
            <small>Used for smaller, instant transfers if supported.</small>
          </div>

          <button type="submit" className={styles.submitBtn} disabled={saving}>
            {saving ? "Saving..." : "Save Bank Details"}
          </button>
        </form>
      </div>

      {toast && <Toast message={toast} onClose={() => setToast("")} />}
    </div>
  );
}
