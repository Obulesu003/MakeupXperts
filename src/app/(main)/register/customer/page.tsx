"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, signIn } from "next-auth/react";
import Link from "next/link";
import styles from "./page.module.css";
import { BANGALORE_LOCATIONS, OCCASIONS } from "@/lib/constants";
import GoogleSignInButton from "@/components/GoogleSignInButton";

type Step = 1 | 2 | 3; // Simplified: 1=Details, 2=Email OTP, 3=Preferences

export default function CustomerRegisterPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isGoogleUser, setIsGoogleUser] = useState(false);

  // Form data
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    location: "",
    occasions: [] as string[],
    referralSource: "",
  });

  // OTP states
  const [emailOtp, setEmailOtp] = useState(["", "", "", "", "", ""]);
  const [emailVerified, setEmailVerified] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);

  const emailOtpRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Detect Google SSO user - skip to Step 3 (phone/location)
  // Also detect dev mode auth params from URL
  useEffect(() => {
    // Check for dev mode auth params in URL
    const urlParams = new URLSearchParams(window.location.search);
    const devAuth = urlParams.get("dev_auth");
    const devEmail = urlParams.get("dev_user_email");
    const devName = urlParams.get("dev_user_name");

    if (devAuth === "google" && devEmail) {
      // Dev mode Google auth - skip to phone/location step
      setIsGoogleUser(true);
      setFormData((prev) => ({
        ...prev,
        name: devName || "",
        email: devEmail,
      }));
      setEmailVerified(true);
      setCurrentStep(3); // Skip to preferences
      // Clean up URL
      window.history.replaceState({}, "", "/register/customer");
      return;
    }

    // Check real session auth
    if (status === "authenticated" && session?.user) {
      const authProvider = (session.user as any).authProvider;
      if (authProvider === "google") {
        setIsGoogleUser(true);
        setFormData((prev) => ({
          ...prev,
          name: session.user?.name || "",
          email: session.user?.email || "",
        }));
        setEmailVerified(true);
        setCurrentStep(3); // Skip to preferences
      }
    }
  }, [session, status]);

  // Resend timer countdown
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  // Scroll to top when step changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentStep]);

  const handleOtpChange = (index: number, value: string) => {
    const otpArray = [...emailOtp];

    if (value.length <= 1) {
      otpArray[index] = value;
      setEmailOtp(otpArray);

      // Auto-focus next input
      if (value && index < 5) {
        emailOtpRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !emailOtp[index] && index > 0) {
      emailOtpRefs.current[index - 1]?.focus();
    }
  };

  const sendEmailOtp = async () => {
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: formData.email, type: "EMAIL" }),
      });

      const data = await res.json();

      if (res.ok) {
        setSuccess(data.message);
        setResendTimer(60);
      } else {
        setError(data.error || "Failed to send OTP");
      }
    } catch {
      setError("Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const verifyEmailOtp = async () => {
    setError("");
    setLoading(true);

    try {
      const otp = emailOtp.join("");

      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: formData.email,
          type: "EMAIL",
          otp,
        }),
      });

      const data = await res.json();

      if (data.success) {
        setEmailVerified(true);
        setSuccess("Email verified successfully!");
        setTimeout(() => {
          setCurrentStep(3); // Go directly to preferences
          setSuccess("");
        }, 1000);
      } else {
        setError(data.error || "Invalid OTP");
      }
    } catch {
      setError("Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      setError("Please fill all required fields");
      return;
    }
    // Enhanced password validation
    const hasUppercase = /[A-Z]/.test(formData.password);
    const hasNumber = /[0-9]/.test(formData.password);
    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (!hasUppercase || !hasNumber) {
      setError(
        "Password must contain at least 1 uppercase letter and 1 number",
      );
      return;
    }

    // Send email OTP and move to step 2
    await sendEmailOtp();
    if (!error) {
      setCurrentStep(2);
    }
  };

  const handleStep3Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.phone || !formData.location) {
      return;
    }
  };

  const handleFinalSubmit = async () => {
    setLoading(true);
    setError("");

    try {
      // For Google SSO users, update their profile instead of creating new account
      if (isGoogleUser) {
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
          router.push("/?welcome=true");
        } else {
          setError(data.error || "Profile update failed");
        }
      } else {
        // Normal registration
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: formData.email,
            password: formData.password,
            fullName: formData.name,
            phone: formData.phone || "",
            location: formData.location,
            occasions: formData.occasions,
            referralSource: formData.referralSource,
            role: "CUSTOMER",
            emailVerified: emailVerified,
          }),
        });

        const data = await res.json();

        if (res.ok) {
          // Auto-login after successful registration
          const loginResult = await signIn("credentials", {
            redirect: false,
            email: formData.email,
            password: formData.password,
          });

          if (loginResult?.ok) {
            router.push("/customer/dashboard?welcome=true");
          } else {
            // Fallback if auto-login fails
            router.push("/login?registered=true");
          }
        } else {
          setError(data.error || "Registration failed");
        }
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleOccasion = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      occasions: prev.occasions.includes(id)
        ? prev.occasions.filter((o) => o !== id)
        : [...prev.occasions, id],
    }));
  };

  const renderOtpInput = () => {
    return (
      <div className={styles.otpContainer}>
        {emailOtp.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              emailOtpRefs.current[index] = el;
            }}
            type="text"
            maxLength={1}
            value={digit}
            onChange={(e) =>
              handleOtpChange(index, e.target.value.replace(/\D/g, ""))
            }
            onKeyDown={(e) => handleOtpKeyDown(index, e)}
            className={styles.otpInput}
            autoFocus={index === 0}
          />
        ))}
      </div>
    );
  };

  const renderProgressBar = () => {
    // For Google users, show simplified progress
    if (isGoogleUser) {
      return (
        <div className={styles.progressBar}>
          <div className={`${styles.progressStep} ${styles.completed}`}>
            <div className={styles.progressDot}>✓</div>
            <span className={styles.progressLabel}>Google</span>
          </div>
          <div
            className={`${styles.progressStep} ${currentStep >= 3 ? styles.active : ""}`}
          >
            <div className={styles.progressDot}>
              {currentStep > 3 ? "✓" : "2"}
            </div>
            <span className={styles.progressLabel}>Preferences</span>
          </div>
        </div>
      );
    }

    return (
      <div className={styles.progressBar}>
        {[1, 2, 3].map((step) => (
          <div
            key={step}
            className={`${styles.progressStep} ${currentStep >= step ? styles.active : ""} ${currentStep > step ? styles.completed : ""}`}
          >
            <div className={styles.progressDot}>
              {currentStep > step ? "✓" : step}
            </div>
            <span className={styles.progressLabel}>
              {step === 1 && "Details"}
              {step === 2 && "Email OTP"}
              {step === 3 && "Finish"}
            </span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <div className={styles.backgroundGlow} />

      <div className={styles.content}>
        {/* Header */}
        <div className={styles.header}>
          <Link href="/register" className={styles.backLink}>
            ← Back
          </Link>
          <span className={styles.badge}>Customer Registration</span>
          <h1 className={styles.title}>Create Your Account</h1>
          <p className={styles.subtitle}>
            Join Bangalore&apos;s premier makeup artist platform
          </p>
        </div>

        {/* Progress Bar */}
        {renderProgressBar()}

        {/* Form Card */}
        <div className={styles.formCard}>
          {error && <div className={styles.error}>{error}</div>}
          {success && <div className={styles.success}>{success}</div>}

          {/* Step 1: Basic Details */}
          {currentStep === 1 && (
            <form onSubmit={handleStep1Submit} className={styles.stepContent}>
              <h2 className={styles.stepTitle}>Personal Information</h2>

              {/* Google SSO Option */}
              <div style={{ marginBottom: "24px" }}>
                <GoogleSignInButton
                  mode="signup"
                  callbackUrl="/complete-profile/customer"
                />
                <p
                  style={{
                    textAlign: "center",
                    color: "var(--color-white-muted)",
                    fontSize: "12px",
                    marginTop: "8px",
                  }}
                >
                  Quick signup - skip email & password
                </p>
              </div>

              {/* Divider */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  margin: "24px 0",
                }}
              >
                <div
                  style={{
                    flex: 1,
                    height: "1px",
                    background: "rgba(255,255,255,0.1)",
                  }}
                />
                <span
                  style={{
                    color: "var(--color-white-muted)",
                    fontSize: "14px",
                  }}
                >
                  or register with email
                </span>
                <div
                  style={{
                    flex: 1,
                    height: "1px",
                    background: "rgba(255,255,255,0.1)",
                  }}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Full Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter your full name"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Email Address *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="your@email.com"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label>Create Password *</label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  placeholder="Min. 8 characters"
                  minLength={8}
                  required
                />
                <span className={styles.hint}>
                  Min 8 chars, 1 uppercase, 1 number
                </span>
              </div>

              <button
                type="submit"
                className={styles.primaryBtn}
                disabled={loading}
              >
                {loading ? "Sending OTP..." : "Continue & Verify Email"}
              </button>
            </form>
          )}

          {/* Step 2: Email OTP Verification */}
          {currentStep === 2 && (
            <div className={styles.stepContent}>
              <div className={styles.otpIcon}>📧</div>
              <h2 className={styles.stepTitle}>Verify Your Email</h2>
              <p className={styles.otpSubtitle}>
                We&apos;ve sent a 6-digit code to
                <br />
                <strong>{formData.email}</strong>
              </p>

              {renderOtpInput()}

              <button
                onClick={() => verifyEmailOtp()}
                className={styles.primaryBtn}
                disabled={loading || emailOtp.join("").length !== 6}
              >
                {loading ? "Verifying..." : "Verify Email"}
              </button>

              <p className={styles.resendText}>
                Didn&apos;t receive the code?{" "}
                {resendTimer > 0 ? (
                  <span>Resend in {resendTimer}s</span>
                ) : (
                  <button
                    onClick={() => sendEmailOtp()}
                    className={styles.resendBtn}
                    disabled={loading}
                  >
                    Resend OTP
                  </button>
                )}
              </p>

              <button
                onClick={() => setCurrentStep(1)}
                className={styles.backBtn}
              >
                ← Change Email
              </button>
            </div>
          )}

          {/* Step 3: Preferences & Optional Details */}
          {currentStep === 3 && (
            <div className={styles.stepContent}>
              <div className={styles.verifiedBadge}>✓ Email Verified</div>
              <h2 className={styles.stepTitle}>Almost Done!</h2>
              <p className={styles.stepHint}>
                Complete your profile (optional fields)
              </p>

              <div className={styles.formGroup}>
                <label>Phone Number (optional)</label>
                <div className={styles.phoneInput}>
                  <span className={styles.countryCode}>+91</span>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        phone: e.target.value.replace(/\D/g, ""),
                      })
                    }
                    placeholder="10-digit number"
                    maxLength={10}
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Your Location in Bangalore</label>
                <select
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                >
                  <option value="">Select your area (optional)</option>
                  {BANGALORE_LOCATIONS.sort().map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label>Occasions you&apos;re interested in</label>
                <div className={styles.occasionGrid}>
                  {OCCASIONS.map((occasion) => (
                    <button
                      key={occasion.id}
                      type="button"
                      className={`${styles.occasionCard} ${formData.occasions.includes(occasion.id) ? styles.selected : ""}`}
                      onClick={() => toggleOccasion(occasion.id)}
                    >
                      <span className={styles.occasionIcon}>
                        {occasion.icon}
                      </span>
                      <span>{occasion.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>How did you hear about us?</label>
                <select
                  value={formData.referralSource}
                  onChange={(e) =>
                    setFormData({ ...formData, referralSource: e.target.value })
                  }
                >
                  <option value="">Select (optional)</option>
                  <option value="google">Google Search</option>
                  <option value="instagram">Instagram</option>
                  <option value="facebook">Facebook</option>
                  <option value="friend">Friend / Family</option>
                  <option value="wedding_planner">Wedding Planner</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <button
                onClick={handleFinalSubmit}
                className={styles.primaryBtn}
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Complete Registration"}
              </button>

              <button
                onClick={() => setCurrentStep(2)}
                className={styles.backBtn}
              >
                ← Back
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className={styles.footer}>
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
