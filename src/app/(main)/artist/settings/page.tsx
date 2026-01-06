"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css"; // Will create this CSS next
import Toast from "@/components/Toast";
import { Icons } from "@/components/Icons";

export default function ArtistSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    accountHolderName: "",
    accountNumber: "",
    bankName: "",
    ifscCode: "",
    branchName: "",
    upiId: "",
  });
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/artist/banking");
      if (res.ok) {
        const data = await res.json();
        // Pre-fill if data exists
        if (data.id) {
          setFormData({
            accountHolderName: data.accountHolderName || "",
            accountNumber: data.accountNumber || "",
            bankName: data.bankName || "",
            ifscCode: data.ifscCode || "",
            branchName: data.branchName || "",
            upiId: data.upiId || "",
          });
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    // Basic validation
    if (!formData.accountNumber.match(/^\d{9,18}$/)) {
      setToast("Invalid Account Number format");
      setSaving(false);
      return;
    }

    try {
      const res = await fetch("/api/artist/banking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setToast("Banking details saved successfully");
      } else {
        throw new Error("Failed to save");
      }
    } catch (e) {
      setToast("Failed to save settings. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return <div className="p-8 text-center">Loading Settings...</div>;

  return (
    <div className={styles.container}>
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
            <p>Your earnings will be transferred to this account.</p>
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
          </div>

          <div className={styles.row}>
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
