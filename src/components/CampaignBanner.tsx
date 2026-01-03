'use client';

import { useState, useEffect } from 'react';
import styles from './CampaignBanner.module.css';

interface Campaign {
  id: string;
  name: string;
  description: string;
  campaignType: string;
  occasion: string;
  discountType: string;
  discountValue: number;
  minBookingValue?: number;
  startDate: string;
  endDate: string;
}

const CAMPAIGN_GRADIENTS: Record<string, string> = {
  DIWALI: 'linear-gradient(135deg, #ff6a00, #ee0979)',
  WEDDING_SEASON: 'linear-gradient(135deg, #f093fb, #f5576c)',
  VALENTINE: 'linear-gradient(135deg, #ff416c, #ff4b2b)',
  NEW_YEAR: 'linear-gradient(135deg, #667eea, #764ba2)',
  HOLI: 'linear-gradient(135deg, #11998e, #38ef7d)',
  CHRISTMAS: 'linear-gradient(135deg, #1a472a, #c41e3a)',
  DEFAULT: 'linear-gradient(135deg, #e91e63, #9c27b0)',
};

const CAMPAIGN_ICONS: Record<string, string> = {
  DIWALI: '🪔',
  WEDDING_SEASON: '💒',
  VALENTINE: '💝',
  NEW_YEAR: '🎆',
  HOLI: '🎨',
  CHRISTMAS: '🎄',
  DEFAULT: '🎉',
};

export default function CampaignBanner() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    fetchCampaigns();
  }, []);

  useEffect(() => {
    if (campaigns.length > 1) {
      const timer = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % campaigns.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [campaigns.length]);

  const fetchCampaigns = async () => {
    try {
      const res = await fetch('/api/customer/campaigns');
      const data = await res.json();
      if (data.success && data.campaigns?.length > 0) {
        setCampaigns(data.campaigns);
      }
    } catch (error) {
      console.error('Error fetching campaigns:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDiscount = (campaign: Campaign) => {
    if (campaign.discountType === 'PERCENTAGE') {
      return `${campaign.discountValue}% OFF`;
    }
    return `₹${campaign.discountValue} OFF`;
  };

  const getGradient = (occasion: string) => {
    return CAMPAIGN_GRADIENTS[occasion] || CAMPAIGN_GRADIENTS.DEFAULT;
  };

  const getIcon = (occasion: string) => {
    return CAMPAIGN_ICONS[occasion] || CAMPAIGN_ICONS.DEFAULT;
  };

  const getDaysRemaining = (endDate: string) => {
    const end = new Date(endDate).getTime();
    const now = new Date().getTime();
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  if (loading || campaigns.length === 0 || dismissed) {
    return null;
  }

  const campaign = campaigns[currentIndex];

  return (
    <div
      className={styles.banner}
      style={{ background: getGradient(campaign.occasion) }}
    >
      <button
        className={styles.dismissButton}
        onClick={() => setDismissed(true)}
        aria-label="Dismiss"
      >
        ✕
      </button>

      <div className={styles.content}>
        <div className={styles.iconWrapper}>
          <span className={styles.icon}>{getIcon(campaign.occasion)}</span>
        </div>

        <div className={styles.info}>
          <h3 className={styles.title}>{campaign.name}</h3>
          <p className={styles.description}>{campaign.description}</p>
          
          <div className={styles.details}>
            <span className={styles.discount}>{formatDiscount(campaign)}</span>
            {campaign.minBookingValue && (
              <span className={styles.minValue}>
                Min. ₹{campaign.minBookingValue.toLocaleString()}
              </span>
            )}
            <span className={styles.expiry}>
              ⏰ {getDaysRemaining(campaign.endDate)} days left
            </span>
          </div>
        </div>

        <button className={styles.ctaButton}>
          Book Now →
        </button>
      </div>

      {campaigns.length > 1 && (
        <div className={styles.indicators}>
          {campaigns.map((_, index) => (
            <button
              key={index}
              className={`${styles.indicator} ${index === currentIndex ? styles.active : ''}`}
              onClick={() => setCurrentIndex(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
