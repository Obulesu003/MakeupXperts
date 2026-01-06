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

    if (!isPhoneVerified) {
      setError("Please verify your phone number first");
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
      // ... rest of submit logic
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
            {/* ... SVG ... */}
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

          {/* Phone Input with Verification */}
          <div className={styles.formGroup}>
            <label>Phone Number *</label>
            <div
              style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}
            >
              <div className={styles.phoneInput} style={{ flex: 1 }}>
                <span className={styles.countryCode}>+91</span>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      phone: e.target.value.replace(/\D/g, "").slice(0, 10),
                    });
                    // Reset verification if phone changes
                    if (isPhoneVerified) setIsPhoneVerified(false);
                  }}
                  placeholder="10-digit number"
                  maxLength={10}
                  required
                  disabled={isPhoneVerified}
                />
              </div>
              {!isPhoneVerified && (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={
                    loading || formData.phone.length !== 10 || timer > 0
                  }
                  style={{
                    padding: "0 20px",
                    height: "50px",
                    borderRadius: "8px",
                    background: timer > 0 ? "#cbd5e1" : "#333",
                    color: "white",
                    border: "none",
                    cursor: timer > 0 ? "not-allowed" : "pointer",
                    fontSize: "14px",
                    fontWeight: 500,
                  }}
                >
                  {timer > 0 ? `${timer}s` : "Send OTP"}
                </button>
              )}
              {isPhoneVerified && (
                <div
                  style={{
                    height: "50px",
                    display: "flex",
                    alignItems: "center",
                    color: "#22c55e",
                    fontWeight: 600,
                    gap: "5px",
                  }}
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Verified
                </div>
              )}
            </div>
          </div>

          {/* OTP Input Field - Only show if sent and not verified */}
          {otpSent && !isPhoneVerified && (
            <div className={styles.formGroup} style={{ marginTop: "-15px" }}>
              <label>Enter OTP</label>
              <div style={{ display: "flex", gap: "10px" }}>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="6-digit code"
                  maxLength={6}
                  style={{
                    padding: "12px",
                    borderRadius: "8px",
                    border: "1px solid #e2e8f0",
                    width: "100%",
                    fontSize: "16px",
                  }}
                />
                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={loading || otp.length !== 6}
                  style={{
                    padding: "0 24px",
                    borderRadius: "8px",
                    background: "#0ea5e9",
                    color: "white",
                    border: "none",
                    cursor: "pointer",
                    fontWeight: 600,
                  }}
                >
                  Verify
                </button>
              </div>
            </div>
          )}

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
