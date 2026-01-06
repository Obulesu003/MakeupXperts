"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

interface FlashSale {
  id: string;
  name: string;
  description?: string;
  discountType: string;
  discountValue: number;
  maxDiscount?: number;
  minTier: string;
  allowedTiers: string[];
  totalSlots: number;
  usedSlots: number;
  maxPerCustomer: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
  createdAt: string;
  _count?: {
    bookings: number;
  };
}

const TIERS = ["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"];

export default function AdminFlashSalesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [flashSales, setFlashSales] = useState<FlashSale[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    discountType: "PERCENTAGE",
    discountValue: 10,
    maxDiscount: 500,
    minTier: "BRONZE",
    allowedTiers: ["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"],
    totalSlots: 50,
    maxPerCustomer: 1,
    startTime: "",
    endTime: "",
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    fetchFlashSales();
  }, []);

  const fetchFlashSales = async () => {
    try {
      const res = await fetch("/api/admin/flash-sales");
      const data = await res.json();
      if (data.success) {
        setFlashSales(data.flashSales || []);
      }
    } catch (error) {
      console.error("Error fetching flash sales:", error);
    } finally {
      setLoading(false);
    }
  };

  const createFlashSale = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/flash-sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        alert("Flash sale created successfully!");
        setShowCreateModal(false);
        fetchFlashSales();
        resetForm();
      } else {
        alert(data.error || "Failed to create flash sale");
      }
    } catch (error) {
      console.error("Error creating flash sale:", error);
      alert("Error creating flash sale");
    } finally {
      setCreating(false);
    }
  };

  const toggleFlashSale = async (id: string, isActive: boolean) => {
    try {
      const res = await fetch(`/api/admin/flash-sales/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      const data = await res.json();
      if (data.success) {
        fetchFlashSales();
      }
    } catch (error) {
      console.error("Error toggling flash sale:", error);
    }
  };

  const deleteFlashSale = async (id: string) => {
    if (!confirm("Are you sure you want to delete this flash sale?")) return;
    try {
      const res = await fetch(`/api/admin/flash-sales/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchFlashSales();
      }
    } catch (error) {
      console.error("Error deleting flash sale:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      discountType: "PERCENTAGE",
      discountValue: 10,
      maxDiscount: 500,
      minTier: "BRONZE",
      allowedTiers: ["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"],
      totalSlots: 50,
      maxPerCustomer: 1,
      startTime: "",
      endTime: "",
    });
  };

  const handleTierChange = (tier: string) => {
    setFormData((prev) => ({
      ...prev,
      allowedTiers: prev.allowedTiers.includes(tier)
        ? prev.allowedTiers.filter((t) => t !== tier)
        : [...prev.allowedTiers, tier],
    }));
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatus = (sale: FlashSale) => {
    const now = new Date();
    const start = new Date(sale.startTime);
    const end = new Date(sale.endTime);

    if (!sale.isActive) return "inactive";
    if (now < start) return "upcoming";
    if (now > end) return "ended";
    if (sale.usedSlots >= sale.totalSlots) return "soldout";
    return "active";
  };

  if (status === "loading" || loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading flash sales...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>⚡ Flash Sales Management</h1>
          <p className={styles.subtitle}>
            Create and manage limited-time offers
          </p>
        </div>
        <button
          className={styles.createBtn}
          onClick={() => setShowCreateModal(true)}
        >
          + New Flash Sale
        </button>
      </div>

      {/* Flash Sales Grid */}
      <div className={styles.salesGrid}>
        {flashSales.map((sale) => {
          const saleStatus = getStatus(sale);
          return (
            <div
              key={sale.id}
              className={`${styles.saleCard} ${styles[saleStatus]}`}
            >
              <div className={styles.saleHeader}>
                <span className={`${styles.statusBadge} ${styles[saleStatus]}`}>
                  {saleStatus.toUpperCase()}
                </span>
                <div className={styles.saleActions}>
                  <button
                    className={styles.toggleBtn}
                    onClick={() => toggleFlashSale(sale.id, sale.isActive)}
                  >
                    {sale.isActive ? "⏸️" : "▶️"}
                  </button>
                  <button
                    className={styles.deleteBtn}
                    onClick={() => deleteFlashSale(sale.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <h3 className={styles.saleName}>{sale.name}</h3>
              {sale.description && (
                <p className={styles.saleDescription}>{sale.description}</p>
              )}

              <div className={styles.discount}>
                {sale.discountType === "PERCENTAGE"
                  ? `${sale.discountValue}% OFF`
                  : `₹${sale.discountValue} OFF`}
              </div>

              <div className={styles.saleStats}>
                <div className={styles.statItem}>
                  <span className={styles.statLabel}>Slots</span>
                  <span className={styles.statValue}>
                    {sale.usedSlots}/{sale.totalSlots}
                  </span>
                </div>
                <div className={styles.statItem}>
                  <span className={styles.statLabel}>Bookings</span>
                  <span className={styles.statValue}>
                    {sale._count?.bookings || 0}
                  </span>
                </div>
              </div>

              <div className={styles.saleTime}>
                <p>
                  📅 {formatDateTime(sale.startTime)} -{" "}
                  {formatDateTime(sale.endTime)}
                </p>
              </div>

              <div className={styles.saleTiers}>
                {sale.allowedTiers.map((tier) => (
                  <span key={tier} className={styles.tierBadge}>
                    {tier}
                  </span>
                ))}
              </div>
            </div>
          );
        })}

        {flashSales.length === 0 && (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>⚡</span>
            <p>No flash sales created yet</p>
            <button
              className={styles.createBtn}
              onClick={() => setShowCreateModal(true)}
            >
              Create Your First Flash Sale
            </button>
          </div>
        )}
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div
          className={styles.modalOverlay}
          onClick={() => setShowCreateModal(false)}
        >
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>Create Flash Sale</h2>
              <button
                className={styles.closeBtn}
                onClick={() => setShowCreateModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={createFlashSale} className={styles.form}>
              <div className={styles.formGroup}>
                <label>Sale Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  placeholder="Weekend Special"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Limited time offer for our loyal customers"
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Discount Type</label>
                  <select
                    value={formData.discountType}
                    onChange={(e) =>
                      setFormData({ ...formData, discountType: e.target.value })
                    }
                  >
                    <option value="PERCENTAGE">Percentage</option>
                    <option value="FIXED">Fixed Amount</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Discount Value</label>
                  <input
                    type="number"
                    value={formData.discountValue}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        discountValue: parseInt(e.target.value),
                      })
                    }
                    min="1"
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Total Slots</label>
                  <input
                    type="number"
                    value={formData.totalSlots}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        totalSlots: parseInt(e.target.value),
                      })
                    }
                    min="1"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Max Per Customer</label>
                  <input
                    type="number"
                    value={formData.maxPerCustomer}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxPerCustomer: parseInt(e.target.value),
                      })
                    }
                    min="1"
                  />
                </div>
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Start Time *</label>
                  <input
                    type="datetime-local"
                    value={formData.startTime}
                    onChange={(e) =>
                      setFormData({ ...formData, startTime: e.target.value })
                    }
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>End Time *</label>
                  <input
                    type="datetime-local"
                    value={formData.endTime}
                    onChange={(e) =>
                      setFormData({ ...formData, endTime: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Allowed Tiers</label>
                <div className={styles.tierCheckboxes}>
                  {TIERS.map((tier) => (
                    <label key={tier} className={styles.tierCheckbox}>
                      <input
                        type="checkbox"
                        checked={formData.allowedTiers.includes(tier)}
                        onChange={() => handleTierChange(tier)}
                      />
                      {tier}
                    </label>
                  ))}
                </div>
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={creating}
                >
                  {creating ? "Creating..." : "Create Flash Sale"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
