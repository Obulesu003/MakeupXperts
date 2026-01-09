"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import styles from "./page.module.css";
import { BANGALORE_LOCATIONS, OCCASIONS } from "@/lib/constants";

export default function CompleteCustomerProfilePage() {
  const router = useRouter();
  const { data: session, status, update } = useSession();

  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  const [timer, setTimer] = useState(0);

  // Restoring missing state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    phone: "",
    location: "",
    occasions: [] as string[],
    referralSource: "",
  });

  const toggleOccasion = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      occasions: prev.occasions.includes(id)
        ? prev.occasions.filter((o) => o !== id)
        : [...prev.occasions, id],
    }));
  };

  // Timer countdown
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleSendOtp = async () => {
    if (!formData.phone || formData.phone.length !== 10) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: `+91${formData.phone}`,
          type: "PHONE",
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setOtpSent(true);
        setTimer(60); // 60 seconds cooldown
        alert("OTP sent successfully!");
      } else {
        setError(data.error || "Failed to send OTP");
      }
    } catch (err) {
      setError("Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      setError("Please enter valid 6-digit OTP");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: `+91${formData.phone}`,
          type: "PHONE",
          otp,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setIsPhoneVerified(true);
        setOtpSent(false); // Hide OTP field after verification
        alert("Phone verified successfully!");
      } else {
        setError(data.error || "Invalid OTP");
      }
    } catch (err) {
      setError("Verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.phone || formData.phone.length !== 10) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }

    if (!formData.location) {
      setError("Please select your location");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/user/complete-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: formData.phone,
          area: formData.location,
          city: "Bangalore",
          occasions: formData.occasions,
          referralSource: formData.referralSource,
        }),
      });
      
      const data = await res.json();
      if (res.ok) {
        await update();
        router.push("/");
      } else {
        setError(data.error || "Failed to complete profile");
      }
    } catch (err) {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading") {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.backgroundGlow} />

      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.googleBadge}>
            Signed in with Google
          </div>
          <h1 className={styles.title}>Complete Your Profile</h1>
          <p className={styles.subtitle}>
            Welcome, {session?.user?.name || session?.user?.email}!
          </p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Error Display */}
          {error && (
            <div
              className={styles.error}
              style={{
                color: "#ef4444",
                background: "#fef2f2",
                padding: "10px",
                borderRadius: "4px",
                marginBottom: "15px",
              }}
            >
              {error}
            </div>
          )}

          {/* Simple Phone Input */}
          <div className={styles.formGroup}>
            <label>Phone Number *</label>
            <div className={styles.phoneInput}>
              <span className={styles.countryCode}>+91</span>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                  });
                }}
                placeholder="10-digit number"
                maxLength={10}
                required
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>Your Location in Bangalore *</label>
            <select
              value={formData.location}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
              required
            >
              <option value="">Select your area</option>
              {BANGALORE_LOCATIONS.sort().map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.formGroup}>
            <label>Occasions you&apos;re interested in (optional)</label>
            <div className={styles.occasionGrid}>
              {OCCASIONS.map((occasion) => (
                <button
                  key={occasion.id}
                  type="button"
                  className={`${styles.occasionCard} ${formData.occasions.includes(occasion.id) ? styles.selected : ""}`}
                  onClick={() => toggleOccasion(occasion.id)}
                >
                  <span className={styles.occasionIcon}>{occasion.icon}</span>
                  <span>{occasion.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.formGroup}>
            <label>How did you hear about us? (optional)</label>
            <select
              value={formData.referralSource}
              onChange={(e) =>
                setFormData({ ...formData, referralSource: e.target.value })
              }
            >
              <option value="">Select</option>
              {[
                "Google Search",
                "Instagram",
                "Facebook",
                "Friend / Family",
                "Wedding Planner",
                "Other",
              ].map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={loading || !isPhoneVerified}
            style={{
              opacity: !isPhoneVerified ? 0.7 : 1,
              cursor: !isPhoneVerified ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Saving..." : "Complete Profile"}
          </button>
        </form>
      </div>
    </div>
  );
}
