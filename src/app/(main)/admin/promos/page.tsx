"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./page.module.css";
import { Icons } from "@/components/Icons";
import Toast from "@/components/Toast";

type PromoCode = {
  id: string;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  minOrder: number | null;
  maxUses: number | null;
  usedCount: number;
  isActive: boolean;
  validUntil: string | null;
  createdAt: string;
};

export default function AdminPromosPage() {
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    code: "",
    description: "",
    discountType: "PERCENTAGE",
    discountValue: 10,
    minOrder: 0,
    maxUses: 0,
    validUntil: "",
    applicableServices: "", // Comma separated
    targetUserId: "",
  });

  useEffect(() => {
    fetchPromos();
  }, []);

  const fetchPromos = async () => {
    try {
      const res = await fetch("/api/admin/promos");
      if (res.ok) setPromos(await res.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      const res = await fetch("/api/admin/promos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          applicableServices: formData.applicableServices
            ? JSON.stringify(
                formData.applicableServices.split(",").map((s) => s.trim()),
              )
            : null,
          targetUserId: formData.targetUserId || null,
        }),
      });

      if (res.ok) {
        setShowModal(false);
        setToast("Promo code created successfully");
        fetchPromos();
        setFormData({
          code: "",
          description: "",
          discountType: "PERCENTAGE",
          discountValue: 10,
          minOrder: 0,
          maxUses: 0,
          validUntil: "",
          applicableServices: "",
          targetUserId: "",
        });
      } else {
        const err = await res.json();
        setToast(err.error || "Failed to create promo");
      }
    } catch (e) {
      setToast("Something went wrong");
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    await fetch("/api/admin/promos", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !isActive }),
    });
    fetchPromos();
    setToast(isActive ? "Promo deactivated" : "Promo activated");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure? This action cannot be undone.")) return;
    await fetch(`/api/admin/promos?id=${id}`, { method: "DELETE" });
    fetchPromos();
    setToast("Promo deleted");
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setToast(`Copied: ${text}`);
  };

  // Stats Logic
  const totalActive = promos.filter((p) => p.isActive).length;
  const totalRedemptions = promos.reduce((sum, p) => sum + p.usedCount, 0);
  const topPromo = [...promos].sort((a, b) => b.usedCount - a.usedCount)[0];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Marketing & Promos</h1>
          <p className={styles.subtitle}>
            Manage discount codes and track performance
          </p>
        </div>
        <div style={{ display: "flex", gap: "12px" }}>
          <button
            onClick={() => setShowModal(true)}
            className={styles.createBtn}
          >
            + Create New Promo
          </button>
          <Link href="/admin" className={styles.backBtn}>
            Back to Dashboard
          </Link>
        </div>
      </header>

      {/* Stats Cards */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Active Campaigns</div>
          <div className={styles.statValue}>{totalActive}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Total Redemptions</div>
          <div className={styles.statValue}>{totalRedemptions}</div>
        </div>
        <div className={styles.statCard}>
          <div className={styles.statLabel}>Top Performer</div>
          <div
            className={styles.statValue}
            style={{ fontSize: "1.5rem", color: "#fbbf24" }}
          >
            {topPromo ? topPromo.code : "-"}
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "4rem", color: "#666" }}>
          Loading Promos...
        </div>
      ) : (
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Usage</th>
                <th>Status</th>
                <th>Expiry</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {promos.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    style={{
                      textAlign: "center",
                      padding: "2rem",
                      color: "#666",
                    }}
                  >
                    No promo codes found. Create your first one!
                  </td>
                </tr>
              ) : (
                promos.map((promo) => (
                  <tr key={promo.id}>
                    <td>
                      <div
                        className={styles.codeBox}
                        onClick={() => copyToClipboard(promo.code)}
                      >
                        {promo.code}{" "}
                        <Icons.Copy size={14} className={styles.copyIcon} />
                      </div>
                      {promo.description && (
                        <div
                          style={{
                            fontSize: "0.8rem",
                            color: "#888",
                            marginTop: 4,
                          }}
                        >
                          {promo.description}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: "1rem" }}>
                        {promo.discountType === "PERCENTAGE"
                          ? `${promo.discountValue}% OFF`
                          : `₹${promo.discountValue} FLAT`}
                      </div>
                      <div style={{ fontSize: "0.75rem", color: "#666" }}>
                        {promo.minOrder
                          ? `Min Order: ₹${promo.minOrder}`
                          : "No Min Order"}
                      </div>
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <Icons.TrendingUp
                          size={16}
                          color={promo.usedCount > 0 ? "#22c55e" : "#666"}
                        />
                        <span style={{ fontWeight: 600 }}>
                          {promo.usedCount}
                        </span>
                        <span style={{ color: "#666" }}>
                          / {promo.maxUses || "∞"}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span
                        className={styles.badge}
                        style={{
                          background: promo.isActive ? "#22c55e" : "#525252",
                        }}
                      >
                        {promo.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td style={{ color: "#fff" }}>
                      {promo.validUntil
                        ? new Date(promo.validUntil).toLocaleDateString()
                        : "Never Expires"}
                    </td>
                    <td>
                      <div className={styles.actions}>
                        <Link
                          href={`/admin/promos/${promo.id}`}
                          className={styles.actionBtn}
                          title="View Stats"
                        >
                          <Icons.TrendingUp size={16} />
                        </Link>
                        <button
                          className={styles.actionBtn}
                          onClick={() => toggleActive(promo.id, promo.isActive)}
                          title={promo.isActive ? "Deactivate" : "Activate"}
                        >
                          {promo.isActive ? (
                            <Icons.Close size={16} />
                          ) : (
                            <Icons.Check size={16} />
                          )}
                        </button>
                        <button
                          className={`${styles.actionBtn} ${styles.deleteBtn}`}
                          onClick={() => handleDelete(promo.id)}
                          title="Delete"
                        >
                          <Icons.Alert size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h2
              style={{
                fontSize: "1.5rem",
                fontWeight: 700,
                marginBottom: "1.5rem",
                color: "white",
              }}
            >
              Create New Promo
            </h2>

            <div className={styles.inputGroup}>
              <label>Promo Code</label>
              <input
                className={styles.input}
                placeholder="e.g. SUMMER2026"
                value={formData.code}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    code: e.target.value.toUpperCase(),
                  })
                }
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
              }}
            >
              <div className={styles.inputGroup}>
                <label>Discount Type</label>
                <select
                  className={styles.input}
                  value={formData.discountType}
                  onChange={(e) =>
                    setFormData({ ...formData, discountType: e.target.value })
                  }
                >
                  <option value="PERCENTAGE">Percentage (%)</option>
                  <option value="FIXED">Fixed Amount (₹)</option>
                </select>
              </div>
              <div className={styles.inputGroup}>
                <label>Value</label>
                <input
                  type="number"
                  className={styles.input}
                  value={formData.discountValue}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      discountValue: Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label>Description</label>
              <input
                className={styles.input}
                placeholder="Internal or public note..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
              }}
            >
              <div className={styles.inputGroup}>
                <label>Max Uses (0 = ∞)</label>
                <input
                  type="number"
                  className={styles.input}
                  value={formData.maxUses}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      maxUses: Number(e.target.value),
                    })
                  }
                />
              </div>
              <div className={styles.inputGroup}>
                <label>Valid Until (Optional)</label>
                <input
                  type="date"
                  className={styles.input}
                  value={formData.validUntil}
                  onChange={(e) =>
                    setFormData({ ...formData, validUntil: e.target.value })
                  }
                  style={{ colorScheme: "dark" }}
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label>Service Restriction (Optional)</label>
              <input
                className={styles.input}
                placeholder="e.g. BRIDAL, HAIR (Comma separated)"
                value={formData.applicableServices}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    applicableServices: e.target.value,
                  })
                }
              />
            </div>

            <div className={styles.inputGroup}>
              <label>Private User Target (User ID - Optional)</label>
              <input
                className={styles.input}
                placeholder="Specific User ID for private code"
                value={formData.targetUserId}
                onChange={(e) =>
                  setFormData({ ...formData, targetUserId: e.target.value })
                }
              />
            </div>

            <div className={styles.modalActions}>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  flex: 1,
                  padding: "0.8rem",
                  borderRadius: "8px",
                  border: "none",
                  background: "rgba(255,255,255,0.1)",
                  color: "white",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                style={{
                  flex: 1,
                  padding: "0.8rem",
                  borderRadius: "8px",
                  border: "none",
                  background: "#fbbf24",
                  color: "black",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                Create Code
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <Toast message={toast} onClose={() => setToast("")} />}
    </div>
  );
}
