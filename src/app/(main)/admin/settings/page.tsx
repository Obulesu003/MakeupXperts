"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import styles from "./page.module.css";
import Toast from "@/components/Toast";

export default function AdminSettings() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [settings, setSettings] = useState({
    commissionRate: 20,
    minPayout: 1000,
    featuredArtistPrice: 500,
    maintenanceMode: false,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/settings");
      if (res.ok) {
        setSettings(await res.json());
      }
    } catch (_error) {
      console.error("Failed to fetch settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      if ((session?.user as any)?.role !== "ADMIN") {
        router.push("/");
      } else {
        fetchSettings();
      }
    }
  }, [status, session, router, fetchSettings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setToastMessage("Settings saved successfully");
        setShowToast(true);
      }
    } catch (_error) {
      setToastMessage("Failed to save settings");
      setShowToast(true);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value =
      e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setSettings({ ...settings, [e.target.name]: value });
  };

  if (loading) return <div className={styles.loading}>Loading settings...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Platform Settings</h1>
        <button onClick={() => router.back()} className={styles.backButton}>
          Back
        </button>
      </header>

      <div className={styles.card}>
        <form onSubmit={handleSave} className={styles.form}>
          <div className={styles.section}>
            <h2>Financial Configuration</h2>
            <div className={styles.inputGroup}>
              <label>Commission Rate (%)</label>
              <input
                type="number"
                name="commissionRate"
                value={settings.commissionRate}
                onChange={handleChange}
              />
              <small>Percentage taken from each booking</small>
            </div>

            <div className={styles.inputGroup}>
              <label>Minimum Payout Amount (₹)</label>
              <input
                type="number"
                name="minPayout"
                value={settings.minPayout}
                onChange={handleChange}
              />
            </div>

            <div className={styles.inputGroup}>
              <label>Featured Artist Price (₹/month)</label>
              <input
                type="number"
                name="featuredArtistPrice"
                value={settings.featuredArtistPrice}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.section}>
            <h2>System Control</h2>
            <div className={styles.checkboxGroup}>
              <label>
                <input
                  type="checkbox"
                  name="maintenanceMode"
                  checked={settings.maintenanceMode}
                  onChange={handleChange}
                />
                Maintenance Mode
              </label>
              <small>Disable bookings while you make updates</small>
            </div>
          </div>

          <div className={styles.actions}>
            <button
              type="submit"
              className={styles.saveButton}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      </div>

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
