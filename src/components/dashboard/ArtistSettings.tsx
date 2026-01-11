"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import styles from "./ArtistSettings.module.css";
import ImageUpload from "@/components/ImageUpload";
import { Icons } from "@/components/Icons";
import Toast from "@/components/Toast";

import { BANGALORE_LOCATIONS } from "@/lib/constants";

interface ArtistSettingsProps {
  onSuccess?: () => void;
}

export default function ArtistSettings({ onSuccess }: ArtistSettingsProps) {
  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Settings</h2>
      <p className={styles.subtitle}>Manage your profile, content, and payout preferences.</p>

      <div className={styles.grid}>
        {/* Profile Edit Card */}
        <Link href="/artist/profile/edit" className={styles.card}>
          <div className={styles.iconWrapper}>
             <Icons.User size={32} />
          </div>
          <div className={styles.cardContent}>
            <h3>Edit Profile & Content</h3>
            <p>Update your bio, portfolio, services, pricing, and social media links.</p>
          </div>
          <div className={styles.arrow}>→</div>
        </Link>

        {/* Portfolio Card */}
        <Link href="/dashboard?tab=portfolio" className={styles.card}>
          <div className={styles.iconWrapper}>
             <Icons.View size={32} />
          </div>
          <div className={styles.cardContent}>
            <h3>Manage Portfolio</h3>
            <p>Upload new work, organize galleries, and showcase your best looks.</p>
          </div>
          <div className={styles.arrow}>→</div>
        </Link>
        
        {/* Bank Settings Card */}
        <Link href="/artist/settings" className={styles.card}>
          <div className={styles.iconWrapper}>
             <Icons.Wallet size={32} />
          </div>
          <div className={styles.cardContent}>
            <h3>Bank & Payout Details</h3>
            <p>Manage your bank account information for automatic payouts.</p>
          </div>
          <div className={styles.arrow}>→</div>
        </Link>
      </div>
    </div>
  );
}
