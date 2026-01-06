"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

interface Campaign {
  id: string;
  name: string;
  description: string;
  campaignType: string;
  occasion: string;
  discountType: string;
  discountValue: number;
  minBookingValue?: number;
  targetTiers: string[];
  targetServices: string[];
  startDate: string;
  endDate: string;
  isActive: boolean;
  autoActivate: boolean;
  createdAt: string;
  _count?: {
    usage: number;
  };
}

const TIERS = ["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"];
const OCCASIONS = [
  "DIWALI",
  "WEDDING_SEASON",
  "VALENTINE",
  "NEW_YEAR",
  "HOLI",
  "CHRISTMAS",
  "CUSTOM",
];
const CAMPAIGN_TYPES = [
  "SEASONAL",
  "FESTIVAL",
  "SPECIAL",
  "FLASH",
  "ANNIVERSARY",
];

const OCCASION_ICONS: Record<string, string> = {
  DIWALI: "🪔",
  WEDDING_SEASON: "💒",
  VALENTINE: "💝",
  NEW_YEAR: "🎆",
  HOLI: "🎨",
  CHRISTMAS: "🎄",
  CUSTOM: "🎉",
};

export default function AdminCampaignsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    campaignType: "SEASONAL",
    occasion: "CUSTOM",
    discountType: "PERCENTAGE",
    discountValue: 15,
    minBookingValue: 1000,
    targetTiers: ["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"],
    targetServices: [],
    startDate: "",
    endDate: "",
    autoActivate: true,
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const fetchCampaigns = async () => {
    try {
      const res = await fetch("/api/admin/campaigns");
      const data = await res.json();
      if (data.success) {
        setCampaigns(data.campaigns || []);
      }
    } catch (error) {
      console.error("Error fetching campaigns:", error);
    } finally {
      setLoading(false);
    }
  };

  const createCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/admin/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        alert("Campaign created successfully!");
        setShowCreateModal(false);
        fetchCampaigns();
        resetForm();
      } else {
        alert(data.error || "Failed to create campaign");
      }
    } catch (error) {
      console.error("Error creating campaign:", error);
      alert("Error creating campaign");
    } finally {
      setCreating(false);
    }
  };

  const toggleCampaign = async (id: string, isActive: boolean) => {
    try {
      const res = await fetch(`/api/admin/campaigns/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !isActive }),
      });
      const data = await res.json();
      if (data.success) {
        fetchCampaigns();
      }
    } catch (error) {
      console.error("Error toggling campaign:", error);
    }
  };

  const deleteCampaign = async (id: string) => {
    if (!confirm("Are you sure you want to delete this campaign?")) return;
    try {
      const res = await fetch(`/api/admin/campaigns/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchCampaigns();
      }
    } catch (error) {
      console.error("Error deleting campaign:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      campaignType: "SEASONAL",
      occasion: "CUSTOM",
      discountType: "PERCENTAGE",
      discountValue: 15,
      minBookingValue: 1000,
      targetTiers: ["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"],
      targetServices: [],
      startDate: "",
      endDate: "",
      autoActivate: true,
    });
  };

  const handleTierChange = (tier: string) => {
    setFormData((prev) => ({
      ...prev,
      targetTiers: prev.targetTiers.includes(tier)
        ? prev.targetTiers.filter((t) => t !== tier)
        : [...prev.targetTiers, tier],
    }));
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatus = (campaign: Campaign) => {
    const now = new Date();
    const start = new Date(campaign.startDate);
    const end = new Date(campaign.endDate);

    if (!campaign.isActive) return "inactive";
    if (now < start) return "upcoming";
    if (now > end) return "ended";
    return "active";
  };

  if (status === "loading" || loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading campaigns...</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>🎊 Campaign Management</h1>
          <p className={styles.subtitle}>
            Create and manage seasonal promotions
          </p>
        </div>
        <button
          className={styles.createBtn}
          onClick={() => setShowCreateModal(true)}
        >
          + New Campaign
        </button>
      </div>

      {/* Campaigns Grid */}
      <div className={styles.campaignsGrid}>
        {campaigns.map((campaign) => {
          const campaignStatus = getStatus(campaign);
          return (
            <div
              key={campaign.id}
              className={`${styles.campaignCard} ${styles[campaignStatus]}`}
            >
              <div className={styles.campaignHeader}>
                <span className={styles.occasionIcon}>
                  {OCCASION_ICONS[campaign.occasion] || "🎉"}
                </span>
                <span
                  className={`${styles.statusBadge} ${styles[campaignStatus]}`}
                >
                  {campaignStatus.toUpperCase()}
                </span>
                <div className={styles.campaignActions}>
                  <button
                    className={styles.toggleBtn}
                    onClick={() =>
                      toggleCampaign(campaign.id, campaign.isActive)
                    }
                  >
                    {campaign.isActive ? "⏸️" : "▶️"}
                  </button>
                  <button
                    className={styles.deleteBtn}
                    onClick={() => deleteCampaign(campaign.id)}
                  >
                    🗑️
                  </button>
                </div>
              </div>

              <h3 className={styles.campaignName}>{campaign.name}</h3>
              <p className={styles.campaignDescription}>
                {campaign.description}
              </p>

              <div className={styles.discount}>
                {campaign.discountType === "PERCENTAGE"
                  ? `${campaign.discountValue}% OFF`
                  : `₹${campaign.discountValue} OFF`}
              </div>

              <div className={styles.campaignMeta}>
                <p>
                  📅 {formatDate(campaign.startDate)} -{" "}
                  {formatDate(campaign.endDate)}
                </p>
                {campaign.minBookingValue && (
                  <p>💰 Min. ₹{campaign.minBookingValue.toLocaleString()}</p>
                )}
                <p>📊 {campaign._count?.usage || 0} uses</p>
              </div>

              <div className={styles.campaignTiers}>
                {campaign.targetTiers.slice(0, 3).map((tier) => (
                  <span key={tier} className={styles.tierBadge}>
                    {tier}
                  </span>
                ))}
                {campaign.targetTiers.length > 3 && (
                  <span className={styles.tierBadge}>
                    +{campaign.targetTiers.length - 3}
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {campaigns.length === 0 && (
          <div className={styles.emptyState}>
            <span className={styles.emptyIcon}>🎊</span>
            <p>No campaigns created yet</p>
            <button
              className={styles.createBtn}
              onClick={() => setShowCreateModal(true)}
            >
              Create Your First Campaign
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
              <h2>Create Campaign</h2>
              <button
                className={styles.closeBtn}
                onClick={() => setShowCreateModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={createCampaign} className={styles.form}>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Campaign Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    required
                    placeholder="Diwali Special"
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>Occasion</label>
                  <select
                    value={formData.occasion}
                    onChange={(e) =>
                      setFormData({ ...formData, occasion: e.target.value })
                    }
                  >
                    {OCCASIONS.map((o) => (
                      <option key={o} value={o}>
                        {OCCASION_ICONS[o]} {o.replace("_", " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Celebrate with special discounts"
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Campaign Type</label>
                  <select
                    value={formData.campaignType}
                    onChange={(e) =>
                      setFormData({ ...formData, campaignType: e.target.value })
                    }
                  >
                    {CAMPAIGN_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Min. Booking Value</label>
                  <input
                    type="number"
                    value={formData.minBookingValue}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        minBookingValue: parseInt(e.target.value),
                      })
                    }
                    min="0"
                    placeholder="1000"
                  />
                </div>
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
                  <label>Start Date *</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                    required
                  />
                </div>
                <div className={styles.formGroup}>
                  <label>End Date *</label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) =>
                      setFormData({ ...formData, endDate: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Target Tiers</label>
                <div className={styles.tierCheckboxes}>
                  {TIERS.map((tier) => (
                    <label key={tier} className={styles.tierCheckbox}>
                      <input
                        type="checkbox"
                        checked={formData.targetTiers.includes(tier)}
                        onChange={() => handleTierChange(tier)}
                      />
                      {tier}
                    </label>
                  ))}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={formData.autoActivate}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        autoActivate: e.target.checked,
                      })
                    }
                  />
                  Auto-activate on start date
                </label>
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
                  {creating ? "Creating..." : "Create Campaign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
