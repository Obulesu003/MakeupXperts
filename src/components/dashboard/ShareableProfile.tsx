"use client";

import { useState, useEffect } from "react";
import styles from "./ShareableProfile.module.css";
import { Icons } from "@/components/Icons";
import Toast from "@/components/Toast";
import { formatExpertise } from "@/lib/formatters";

export default function ShareableProfile({ profile }: { profile?: any }) {
  const [profileUrl, setProfileUrl] = useState("");
  const [artist, setArtist] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (profile) {
       setArtist(profile);
       const baseUrl = window.location.origin;
       setProfileUrl(`${baseUrl}/artists/${profile.id}`);
    } else {
       fetchProfileInfo();
    }
  }, [profile]);

  const fetchProfileInfo = async () => {
    try {
      const res = await fetch("/api/artist/profile");
      if (res.ok) {
        const data = await res.json();
        setArtist(data);
        const baseUrl = window.location.origin;
        setProfileUrl(`${baseUrl}/artists/${data.id}`); // Using Artist ID (PK) for lookup
      }
    } catch (e) {
      console.error(e);
    }
  };



  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setShowToast(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error("Failed to copy");
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${artist?.fullName || "My"} Profile on Makeup Xpert`,
          text: `Check out my makeup portfolio and book appointments!`,
          url: profileUrl,
        });
      } catch (err) {
        console.log("Share cancelled");
      }
    } else {
      copyToClipboard();
    }
  };

  const downloadQr = async () => {
    if (!profileUrl) return;
    setDownloading(true);
    try {
      const url = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&format=png&data=${encodeURIComponent(profileUrl)}`;
      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `qrcode-${artist?.fullName?.replace(/\s+/g, "-") || "profile"}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (e) {
      console.error("Download failed", e);
    } finally {
      setDownloading(false);
    }
  };

  const qrCodeUrl = profileUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=d4af37&bgcolor=1a1a1a&data=${encodeURIComponent(profileUrl)}`
    : "";

  return (
    <div className={styles.container}>
      {/* 1. Digital Business Card Preview */}
      <div className={styles.cardPreview}>
        <div className={styles.cardInner}>
          <div className={styles.cardHeader}>
            {artist?.profilePicture ? (
              <img
                src={artist.profilePicture}
                alt="Profile"
                className={styles.cardAvatar}
              />
            ) : (
              <div className={styles.cardAvatarPlaceholder}>
                {artist?.fullName?.[0]}
              </div>
            )}
            <div className={styles.cardInfo}>
              <h3>{artist?.fullName || "Artist Name"}</h3>
              <p>
                {formatExpertise(artist?.expertise)} • {artist?.city || "City"}
              </p>
              <div className={styles.ratingBadge}>
                <Icons.Star size={12} fill="#d4af37" />
                <span>4.9 (120 Reviews)</span>
              </div>
            </div>
          </div>
          <div className={styles.cardQr}>
            {qrCodeUrl && <img src={qrCodeUrl} alt="QR" />}
          </div>
          <div className={styles.cardFooter}>
            <span>MakeupXpert.com</span>
          </div>
        </div>
        <button
          className={styles.downloadCardBtn}
          onClick={downloadQr}
          disabled={downloading}
        >
          <Icons.Download size={16} />
          {downloading ? "Downloading..." : "Download QR"}
        </button>
      </div>

      {/* 2. Sharing Controls */}
      <div className={styles.shareControls}>
        <div className={styles.controlGroup}>
          <label>Your Profile Link</label>
          <div className={styles.linkBox}>
            <input type="text" value={profileUrl} readOnly />
            <button
              onClick={copyToClipboard}
              className={copied ? styles.copied : ""}
            >
              {copied ? <Icons.Check size={20} /> : <Icons.Copy size={20} />}
            </button>
          </div>
        </div>

        <div className={styles.controlGroup}>
          <label>Share via</label>
          <div className={styles.socialGrid}>
            <button className={styles.shareBtn} onClick={handleNativeShare}>
              <div className={styles.iconBox}>
                <Icons.Share size={20} />
              </div>
              <span>More Options</span>
            </button>
            <a
              href={`https://wa.me/?text=Check%20out%20my%20portfolio:%20${encodeURIComponent(profileUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.shareBtn}
            >
              <div
                className={styles.iconBox}
                style={{ color: "#25D366", borderColor: "#25D366" }}
              >
                <Icons.MessageCircle size={20} />
              </div>
              <span>WhatsApp</span>
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(profileUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.shareBtn}
            >
              <div
                className={styles.iconBox}
                style={{ color: "#1877F2", borderColor: "#1877F2" }}
              >
                <Icons.Facebook size={20} />
              </div>
              <span>Facebook</span>
            </a>
            <a
              href={`mailto:?subject=Check out my Makeup Portfolio&body=Hi, look at my work here: ${profileUrl}`}
              className={styles.shareBtn}
            >
              <div
                className={styles.iconBox}
                style={{ color: "#EA4335", borderColor: "#EA4335" }}
              >
                <Icons.Mail size={20} />
              </div>
              <span>Email</span>
            </a>
          </div>
        </div>
      </div>

      {showToast && (
        <Toast
          message="Link copied to clipboard!"
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
