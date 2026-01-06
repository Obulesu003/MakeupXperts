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
}

const OCCASION_GRADIENTS: Record<string, string> = {
  DIWALI: "linear-gradient(135deg, #ff6a00, #ee0979)",
  WEDDING_SEASON: "linear-gradient(135deg, #f093fb, #f5576c)",
  VALENTINE: "linear-gradient(135deg, #ff416c, #ff4b2b)",
  NEW_YEAR: "linear-gradient(135deg, #667eea, #764ba2)",
  HOLI: "linear-gradient(135deg, #11998e, #38ef7d)",
  CHRISTMAS: "linear-gradient(135deg, #1a472a, #c41e3a)",
};

const OCCASION_ICONS: Record<string, string> = {
  DIWALI: "🪔",
  WEDDING_SEASON: "💒",
  VALENTINE: "💝",
  NEW_YEAR: "🎆",
  HOLI: "🎨",
  CHRISTMAS: "🎄",
};

export default function CampaignsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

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
      const res = await fetch("/api/customer/campaigns");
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

  const formatDiscount = (campaign: Campaign) => {
    if (campaign.discountType === "PERCENTAGE") {
      return `${campaign.discountValue}% OFF`;
    }
    return `₹${campaign.discountValue} OFF`;
  };

  const getGradient = (occasion: string) => {
    return (
      OCCASION_GRADIENTS[occasion] ||
      "linear-gradient(135deg, #e91e63, #9c27b0)"
    );
  };

  const getIcon = (occasion: string) => {
    return OCCASION_ICONS[occasion] || "🎉";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate).getTime();
    const now = new Date().getTime();
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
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
        <h1 className={styles.title}>🎊 Active Campaigns</h1>
        <p className={styles.subtitle}>
          Special offers and seasonal promotions just for you
        </p>
      </div>

      {/* Campaigns Grid */}
      {campaigns.length > 0 ? (
        <div className={styles.campaignsGrid}>
          {campaigns.map((campaign) => (
            <div
              key={campaign.id}
              className={styles.campaignCard}
              style={{ background: getGradient(campaign.occasion) }}
            >
              <div className={styles.cardHeader}>
                <span className={styles.campaignIcon}>
                  {getIcon(campaign.occasion)}
                </span>
                <span className={styles.campaignType}>
                  {campaign.campaignType}
                </span>
              </div>

              <div className={styles.cardContent}>
                <h3 className={styles.campaignName}>{campaign.name}</h3>
                <p className={styles.campaignDescription}>
                  {campaign.description}
                </p>

                <div className={styles.discountBadge}>
                  {formatDiscount(campaign)}
                </div>

                {campaign.minBookingValue && (
                  <p className={styles.minBooking}>
                    Min. booking: ₹{campaign.minBookingValue.toLocaleString()}
                  </p>
                )}

                <div className={styles.campaignMeta}>
                  <div className={styles.metaItem}>
                    <span className={styles.metaIcon}>🗓️</span>
                    <span>
                      {formatDate(campaign.startDate)} -{" "}
                      {formatDate(campaign.endDate)}
                    </span>
                  </div>
                  <div className={styles.metaItem}>
                    <span className={styles.metaIcon}>⏰</span>
                    <span>{getDaysRemaining(campaign.endDate)} days left</span>
                  </div>
                </div>

                {campaign.targetTiers.length > 0 && (
                  <div className={styles.eligibleTiers}>
                    <span className={styles.tiersLabel}>For:</span>
                    {campaign.targetTiers.map((tier) => (
                      <span key={tier} className={styles.tierBadge}>
                        {tier}
                      </span>
                    ))}
                  </div>
                )}

                {campaign.targetServices.length > 0 && (
                  <div className={styles.targetServices}>
                    <span className={styles.servicesLabel}>Valid on:</span>
                    <span className={styles.servicesList}>
                      {campaign.targetServices.join(", ")}
                    </span>
                  </div>
                )}
              </div>

              <div className={styles.cardFooter}>
                <button className={styles.bookButton}>Book Now & Save →</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>📅</span>
          <h3>No Active Campaigns</h3>
          <p>Check back soon for exciting seasonal offers and promotions!</p>
        </div>
      )}
    </div>
  );
}
