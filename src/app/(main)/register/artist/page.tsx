"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession, signIn } from "next-auth/react";
import styles from "./page.module.css";
import { BANGALORE_LOCATIONS } from "@/lib/constants";
import ImageUpload from "@/components/ImageUpload";
import { Icons } from "@/components/Icons";
import GoogleSignInButton from "@/components/GoogleSignInButton";

// Expertise options
const EXPERTISE_OPTIONS = [
  "Bridal Makeup",
  "Party Makeup",
  "Engagement Makeup",
  "Reception Makeup",
  "HD Makeup",
  "Airbrush Makeup",
  "Editorial/Fashion",
  "Hairstyling",
  "Mehndi",
  "Saree Draping",
  "Pre-Wedding Shoot",
  "Natural/No-Makeup Look",
  "South Indian Bridal",
  "North Indian Bridal",
  "Muslim Bridal",
  "Christian Bridal",
  "Other (Add Custom)",
];

// Validation helpers
const validatePhone = (phone: string) =>
  /^[6-9]\d{9}$/.test(phone.replace(/\s/g, ""));
const validateEmail = (email: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePassword = (pwd: string) =>
  pwd.length >= 8 && /[A-Z]/.test(pwd) && /[0-9]/.test(pwd);
const validateAadhaar = (aadhaar: string) =>
  /^\d{12}$/.test(aadhaar.replace(/\s/g, ""));

type FormData = {
  fullName: string;
  email: string;
  password?: string;
  phone: string;
  address: string;
  city: string;
  area: string;
  experience: string;
  expertise: string[];
  customExpertise: string[];
  bio: string;
  aadhaarNumber: string;
  panNumber: string;
  aadhaarFrontUrl: string;
  aadhaarBackUrl: string;
  panCardUrl: string;
  certificationUrl: string;
  videoIntroUrl: string;
  profilePicture: string;
  pricing: Record<string, number>;
  instagram: string;
  facebook: string;
  offersCourses: boolean;
  ownsSalon: boolean;
  servicePortfolio: Record<string, string[]>;
  customServices: string[];
};

const initialFormData: FormData = {
  // ... (previous fields)
  fullName: "",
  email: "",
  password: "",
  phone: "",
  address: "",
  city: "Bangalore",
  area: "",
  experience: "",
  expertise: [],
  customExpertise: [],
  customServices: [],
  bio: "",
  aadhaarNumber: "",
  panNumber: "",
  aadhaarFrontUrl: "",
  aadhaarBackUrl: "",
  panCardUrl: "",
  certificationUrl: "",
  videoIntroUrl: "",
  profilePicture: "",
  pricing: {},
  instagram: "",
  facebook: "",
  offersCourses: false,
  ownsSalon: false,
  servicePortfolio: {},
};

export default function ArtistRegisterPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [step, setStep] = useState(1);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailOtp, setEmailOtp] = useState("");
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [verifyingEmailOtp, setVerifyingEmailOtp] = useState(false);
  const [newCustomExpertise, setNewCustomExpertise] = useState("");
  const [isCustomArea, setIsCustomArea] = useState(false);
  const customExpertiseRef = useRef<HTMLInputElement>(null);
  
  // UI States for OTP
  const [otpMessage, setOtpMessage] = useState("");
  const [otpError, setOtpError] = useState("");

  // Derived state
  const isGoogleUser = !!session?.user;
  const stepLabels = ["Basic Details", "Professional Profile", "Verification", "Pricing"];

  // Initialize step based on session
  useEffect(() => {
    if (session?.user) {
      setStep(2);
      setFormData(prev => ({
        ...prev,
        fullName: session.user?.name || "",
        email: session.user?.email || "",
        profilePicture: session.user?.image || ""
      }));
      setEmailVerified(true);
    }
  }, [session]);

  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleExpertiseChange = (exp: string) => {
    setFormData((prev) => {
      const exists = prev.expertise.includes(exp);
      return {
        ...prev,
        expertise: exists
          ? prev.expertise.filter((e) => e !== exp)
          : [...prev.expertise, exp],
      };
    });
  };

  const addCustomExpertise = () => {
    if (newCustomExpertise.trim() && !formData.customExpertise.includes(newCustomExpertise.trim())) {
      setFormData(prev => ({
        ...prev,
        customExpertise: [...prev.customExpertise, newCustomExpertise.trim()]
      }));
      setNewCustomExpertise("");
    }
  };

  const removeCustomExpertise = (exp: string) => {
    setFormData(prev => ({
       ...prev,
       customExpertise: prev.customExpertise.filter(e => e !== exp)
    }));
  };

  const sendEmailOtp = async () => {
      setSendingEmailOtp(true);
      setError("");
      setOtpError("");
      setOtpMessage("");
      
      try {
        const res = await fetch("/api/auth/send-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier: formData.email, type: "EMAIL" }),
        });
        const data = await res.json();
        
        if (res.ok) {
           setOtpMessage("OTP sent to " + formData.email);
        } else {
           setOtpError(data.error || "Failed to send OTP");
        }
      } catch (err) {
         setOtpError("Failed to send OTP. Please try again.");
      } finally {
        setSendingEmailOtp(false);
      }
  };
  
  const verifyEmailOtp = async () => {
      setVerifyingEmailOtp(true);
      setError("");
      setOtpError("");
      
      try {
         const res = await fetch("/api/auth/verify-otp", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ identifier: formData.email, type: "EMAIL", otp: emailOtp }),
         });
         const data = await res.json();
         
         if (res.ok && data.success) {
             setEmailVerified(true);
             setOtpMessage("Email verified successfully!");
         } else {
             setOtpError(data.error || "Invalid OTP");
         }
      } catch (err) {
           setOtpError("Verification failed. Please try again.");
      } finally {
           setVerifyingEmailOtp(false);
      }
  };

  // Helper to get all selected expertise
  const allExpertise = [...formData.expertise, ...formData.customExpertise];
  const totalSteps = 4;

  const updatePricing = (service: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      pricing: { ...prev.pricing, [service]: parseFloat(value) || 0 },
    }));
  };

  const nextStep = () => {
    setError("");
    // Basic validation per step
    if (step === 1 && !isGoogleUser) {
       if (!formData.fullName || !formData.email || !formData.password || !formData.phone) {
          setError("Please fill all required fields");
          return;
       }
       if (!emailVerified) {
          setError("Please verify your email first");
          return;
       }
    }
    
    if (step === 2) {
       if (!formData.experience || formData.expertise.length === 0) {
          setError("Please select at least one expertise and experience");
          return;
       }
    }

    if (step === 3) {
       if (!formData.aadhaarNumber || !formData.profilePicture) {
          setError("Please complete mandatory verification fields");
          return;
       }
    }

    setStep((prev) => Math.min(prev + 1, totalSteps));
    window.scrollTo(0, 0);
  };

  const prevStep = () => {
    setError("");
    setStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate pricing - at least one price for selected expertise
    const hasAtLeastOnePrice = allExpertise.some(
      (exp) => formData.pricing[exp] && parseFloat(String(formData.pricing[exp])) > 0,
    );
    if (!hasAtLeastOnePrice) {
      setError("Please set a price for at least one of your services.");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      let userId = "";

      // 1. If Logged In (Google), use Session ID
      if (session?.user?.id) {
        userId = session.user.id;
      } else {
        // 2. If New User (Email), Create User First
        const regRes = await fetch("/api/auth/register", {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify({
              fullName: formData.fullName,
              email: formData.email,
              password: formData.password,
              phone: formData.phone,
              location: formData.address,
              area: formData.area
           })
        });
        
        const regData = await regRes.json();
        if (!regRes.ok) {
           const errorMsg = regData.details 
             ? `Account Creation Failed: ${regData.details.map((d: any) => `${d.path.join('.')}: ${d.message}`).join(', ')}`
             : regData.error || "Failed to create account";
           throw new Error(errorMsg);
        }
        userId = regData.userId;
      }

      if (!userId) throw new Error("User ID generation failed");

      // 3. Create Artist Profile
      // Construct customServices from pricing map
      const customServices = Object.entries(formData.pricing)
        .filter(([_, price]) => price && (typeof price === 'number' ? price > 0 : parseFloat(String(price)) > 0))
        .map(([name, price]) => ({
          name,
          price: typeof price === 'number' ? price : parseFloat(String(price)),
          description: name === "Other" ? "Custom Service" : name
        }));

      const res = await fetch("/api/artists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          userId, // Pass the userId
          expertise: [...formData.expertise, ...formData.customExpertise].join(
            ", ",
          ),
          socialLinks: JSON.stringify({
            instagram: formData.instagram,
            facebook: formData.facebook,
          }),
          // Pass the robust list of all services
          customServices: JSON.stringify(customServices),
          servicePortfolio: formData.servicePortfolio, // Pass portfolio mapping
          
          // Keep legacy fields for backward compatibility/sorting
          bridalHD:
            formData.pricing["Bridal Makeup"] ||
            formData.pricing["HD Makeup"] ||
            null,
          partyPackage: formData.pricing["Party Makeup"] || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        const errorMsg = data.details 
          ? `Validation failed: ${data.details.map((d: any) => `${d.path.join('.')}: ${d.message}`).join(', ')}`
          : data.error || "Registration failed";
        throw new Error(errorMsg);
      }

      // 4. Auto-Login if we just created the account
      if (!session?.user?.id) {
        const loginResult = await signIn("credentials", {
          redirect: false,
          email: formData.email,
          password: formData.password,
        });

        if (!loginResult?.ok) {
           console.error("Auto-login failed:", loginResult?.error);
           router.push("/login?registered=true");
           return;
        }
      }

      router.push("/register/success");
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.label}>Apply Now</span>
          <h1 className={styles.title}>
            <span className={styles.outlined}>Join Our</span>
            <span className={styles.filled}>Elite Artist Network</span>
          </h1>
          <p className={styles.subtitle}>
            Showcase your talent to thousands of clients across Bangalore.
            <span className={styles.gold}> Earn 80%</span> of every booking.
          </p>
        </div>
      </section>

      {/* Form Section */}
      <section className={styles.formSection}>
        <div className={styles.container}>
          {/* Progress Indicator */}
          <div className={styles.progress}>
            {isGoogleUser && (
              <div className={`${styles.progressStep} ${styles.completed}`}>
                <div className={styles.progressNumber}>✓</div>
                <span className={styles.progressLabel}>Google</span>
              </div>
            )}
            {(isGoogleUser ? stepLabels.slice(1) : stepLabels).map(
              (label, i) => {
                const actualStep = isGoogleUser ? i + 2 : i + 1;
                return (
                  <div
                    key={label}
                    className={`${styles.progressStep} ${step === actualStep ? styles.active : ""} ${step > actualStep ? styles.completed : ""}`}
                  >
                    <div className={styles.progressNumber}>
                      {step > actualStep ? "✓" : isGoogleUser ? i + 2 : i + 1}
                    </div>
                    <span className={styles.progressLabel}>{label}</span>
                  </div>
                );
              },
            )}
          </div>

          {/* Form Card */}
          <form onSubmit={handleSubmit} className={styles.form}>
            {error && (
              <div className={styles.error}>
                <Icons.Alert size={16} /> {error}
              </div>
            )}

            {/* STEP 1: BASIC DETAILS */}
            {step === 1 && (
              <div className={styles.stepContent}>
                <h2 className={styles.stepTitle}>Basic Details</h2>
                <p className={styles.stepHint}>Tell us about yourself</p>

                {/* Google SSO Option */}
                <div style={{ marginBottom: "24px" }}>
                  <GoogleSignInButton
                    mode="signup"
                    callbackUrl="/complete-profile/artist"
                  />
                  <p
                    style={{
                      textAlign: "center",
                      color: "var(--color-white-muted)",
                      fontSize: "12px",
                      marginTop: "8px",
                    }}
                  >
                    Quick signup - skip email & password verification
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

                <div className={styles.grid}>
                  <div className={styles.formGroup}>
                    <label>Full Name *</label>
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) =>
                        updateFormData("fullName", e.target.value)
                      }
                      placeholder="Your full name"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>
                      Email *{" "}
                      {emailVerified && (
                        <span style={{ color: "#22c55e", fontSize: "12px" }}>
                          ✓ Verified
                        </span>
                      )}
                    </label>
                    <div style={{ display: "flex", gap: "10px" }}>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => {
                          updateFormData("email", e.target.value);
                          setEmailVerified(false);
                        }}
                        placeholder="you@example.com"
                        disabled={emailVerified}
                        style={{ flex: 1 }}
                      />
                      {!emailVerified && validateEmail(formData.email) && (
                        <button
                          type="button"
                          onClick={sendEmailOtp}
                          disabled={sendingEmailOtp}
                          style={{
                            padding: "10px 16px",
                            background: "var(--color-gold)",
                            color: "black",
                            border: "none",
                            borderRadius: "8px",
                            fontWeight: 600,
                            cursor: "pointer",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {sendingEmailOtp ? "Sending..." : "Send OTP"}
                        </button>
                      )}
                    </div>
                    {formData.email && !validateEmail(formData.email) && (
                      <span style={{ color: "#ef4444", fontSize: "12px" }}>
                        Invalid email format
                      </span>
                    )}
                    {!emailVerified && validateEmail(formData.email) && (
                      <div
                        style={{
                          display: "flex",
                          gap: "10px",
                          marginTop: "10px",
                        }}
                      >
                        <input
                          type="text"
                          value={emailOtp}
                          onChange={(e) =>
                            setEmailOtp(
                              e.target.value.replace(/\D/g, "").slice(0, 6),
                            )
                          }
                          placeholder="Enter 6-digit OTP"
                          style={{ flex: 1 }}
                        />
                        <button
                          type="button"
                          onClick={verifyEmailOtp}
                          disabled={verifyingEmailOtp || emailOtp.length !== 6}
                          style={{
                            padding: "10px 16px",
                            background:
                              emailOtp.length === 6
                                ? "#22c55e"
                                : "rgba(255,255,255,0.1)",
                            color:
                              emailOtp.length === 6
                                ? "white"
                                : "var(--color-white-muted)",
                            border: "none",
                            borderRadius: "8px",
                            fontWeight: 600,
                            cursor:
                              emailOtp.length === 6 ? "pointer" : "not-allowed",
                          }}
                        >
                          {verifyingEmailOtp ? "Verifying..." : "Verify"}
                        </button>
                      </div>
                    )}
                    {(otpMessage || otpError) && !emailVerified && (
                       <div style={{ marginTop: "10px", fontSize: "13px" }}>
                          {otpMessage && <span style={{ color: "#22c55e", display: "block" }}>{otpMessage}</span>}
                          {otpError && <span style={{ color: "#ef4444", display: "block" }}>{otpError}</span>}
                       </div>
                    )}
                  </div>
                  <div className={styles.formGroup}>
                    <label>Password *</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) =>
                        updateFormData("password", e.target.value)
                      }
                      placeholder="Min 8 chars, 1 uppercase, 1 number"
                    />
                    {formData.password &&
                      !validatePassword(formData.password) && (
                        <span style={{ color: "#ef4444", fontSize: "12px" }}>
                          Min 8 chars, 1 uppercase, 1 number required
                        </span>
                      )}
                  </div>
                  <div className={styles.formGroup}>
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        updateFormData(
                          "phone",
                          e.target.value.replace(/\D/g, "").slice(0, 10),
                        )
                      }
                      placeholder="9876543210"
                      style={{ flex: 1 }}
                    />
                  </div>
                  <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                    <label>Area in Bangalore</label>
                    <select
                      value={isCustomArea ? "Other" : formData.area}
                      onChange={(e) => {
                        if (e.target.value === "Other") {
                          setIsCustomArea(true);
                          updateFormData("area", "");
                        } else {
                          setIsCustomArea(false);
                          updateFormData("area", e.target.value);
                        }
                      }}
                    >
                      <option value="">Select Area</option>
                      {BANGALORE_LOCATIONS.map((a) => (
                        <option key={a} value={a}>
                          {a}
                        </option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                    {isCustomArea && (
                      <input
                        type="text"
                        value={formData.area}
                        onChange={(e) => updateFormData("area", e.target.value)}
                        placeholder="Enter your area"
                        style={{ marginTop: "10px" }}
                      />
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: PROFESSIONAL PROFILE */}
            {step === 2 && (
              <div className={styles.stepContent}>
                <h2 className={styles.stepTitle}>Professional Profile</h2>
                <p className={styles.stepHint}>
                  Share your experience and expertise
                </p>
                <div className={styles.grid}>
                  <div className={styles.formGroup}>
                    <label>Years of Experience *</label>
                    <input
                      type="number"
                      value={formData.experience}
                      onChange={(e) =>
                        updateFormData("experience", e.target.value)
                      }
                      placeholder="e.g. 5"
                      min="0"
                    />
                  </div>
                  <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                    <label>Expertise * (Select all that apply)</label>
                    <div className={styles.checkboxGroup}>
                      {EXPERTISE_OPTIONS.map((exp) => (
                        <label
                          key={exp}
                          className={`${styles.checkbox} ${formData.expertise.includes(exp) ? styles.checked : ""}`}
                        >
                          <input
                            type="checkbox"
                            checked={formData.expertise.includes(exp)}
                            onChange={() => handleExpertiseChange(exp)}
                          />
                          {exp}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Custom Expertise */}
                  <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                    <label>Add Custom Services</label>
                    <div style={{ display: "flex", gap: "10px" }}>
                        <input
                          ref={customExpertiseRef}
                          type="text"
                          value={newCustomExpertise}
                          onChange={(e) => setNewCustomExpertise(e.target.value)}
                          placeholder="e.g., Fantasy Makeup, SFX Makeup"
                          style={{ flex: 1 }}
                          onKeyDown={(e) =>
                            e.key === "Enter" &&
                            (e.preventDefault(), addCustomExpertise())
                          }
                        />
                      <button
                        type="button"
                        onClick={addCustomExpertise}
                        style={{
                          padding: "10px 20px",
                          background: "var(--color-gold)",
                          color: "black",
                          border: "none",
                          borderRadius: "8px",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Add
                      </button>
                    </div>
                    {formData.customExpertise.length > 0 && (
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          gap: "8px",
                          marginTop: "12px",
                        }}
                      >
                        {formData.customExpertise.map((exp) => (
                          <span
                            key={exp}
                            style={{
                              padding: "6px 12px",
                              background: "var(--color-gold)",
                              color: "black",
                              borderRadius: "20px",
                              fontSize: "14px",
                              display: "flex",
                              alignItems: "center",
                              gap: "8px",
                            }}
                          >
                            {exp}
                            <button
                              type="button"
                              onClick={() => removeCustomExpertise(exp)}
                              style={{
                                background: "none",
                                border: "none",
                                cursor: "pointer",
                                fontSize: "16px",
                                lineHeight: 1,
                              }}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                    <label>Bio / About You</label>
                    <textarea
                      value={formData.bio}
                      onChange={(e) => updateFormData("bio", e.target.value)}
                      placeholder="Tell clients about your style, training, and what makes you unique..."
                      rows={4}
                      maxLength={500}
                    />
                    <span className={styles.charCount}>
                      {formData.bio.length} / 500
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: VERIFICATION */}
            {step === 3 && (
              <div className={styles.stepContent}>
                <h2
                  className={styles.stepTitle}
                  style={{ color: "var(--color-gold)" }}
                >
                  <Icons.Shield size={28} style={{ marginRight: 10 }} />{" "}
                  Verification
                </h2>
                <p className={styles.stepHint}>
                  We require valid government ID for trust and safety.
                </p>
                <div className={styles.grid}>
                  <div className={styles.formGroup}>
                    <label>Aadhaar Number * (12 digits)</label>
                    <input
                      type="text"
                      value={formData.aadhaarNumber}
                      onChange={(e) => {
                        // Format as XXXX XXXX XXXX
                        const val = e.target.value
                          .replace(/\D/g, "")
                          .slice(0, 12);
                        const formatted = val.replace(/(\d{4})(?=\d)/g, "$1 ");
                        updateFormData("aadhaarNumber", formatted);
                      }}
                      placeholder="1234 5678 9012"
                    />
                    {formData.aadhaarNumber &&
                      !validateAadhaar(formData.aadhaarNumber) && (
                        <span style={{ color: "#ef4444", fontSize: "12px" }}>
                          Enter valid 12-digit Aadhaar
                        </span>
                      )}
                  </div>
                  <div className={styles.formGroup}>
                    <label>PAN Number (Optional)</label>
                    <input
                      type="text"
                      value={formData.panNumber}
                      onChange={(e) =>
                        updateFormData(
                          "panNumber",
                          e.target.value.toUpperCase().slice(0, 10),
                        )
                      }
                      placeholder="ABCDE1234F"
                    />
                  </div>
                  <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                    <label>Profile Picture *</label>
                    <ImageUpload
                      key="profile-picture"
                      onUpload={(url) => updateFormData("profilePicture", url)}
                      currentImage={formData.profilePicture}
                      folder="profiles"
                      label="Upload Photo"
                      usePublicApi={true}
                    />
                  </div>
                  <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                    <label>Aadhaar Card Front *</label>
                    <ImageUpload
                      key="aadhaar-front"
                      onUpload={(url) => updateFormData("aadhaarFrontUrl", url)}
                      currentImage={formData.aadhaarFrontUrl}
                      folder="verification"
                      label="Upload Front Side"
                      usePublicApi={true}
                    />
                  </div>
                  <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                    <label>Aadhaar Card Back *</label>
                    <ImageUpload
                      key="aadhaar-back"
                      onUpload={(url) => updateFormData("aadhaarBackUrl", url)}
                      currentImage={formData.aadhaarBackUrl}
                      folder="verification"
                      label="Upload Back Side"
                      usePublicApi={true}
                    />
                  </div>
                  <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                    <label>PAN Card Image *</label>
                    <ImageUpload
                      key="pan-card"
                      onUpload={(url) => updateFormData("panCardUrl", url)}
                      currentImage={formData.panCardUrl}
                      folder="verification"
                      label="Upload PAN Card"
                      usePublicApi={true}
                    />
                  </div>
                  <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                    <label>Makeup Certification (Optional)</label>
                    <ImageUpload
                      key="certification"
                      onUpload={(url) =>
                        updateFormData("certificationUrl", url)
                      }
                      currentImage={formData.certificationUrl}
                      folder="verification"
                      label="Select Certificate"
                      usePublicApi={true}
                    />
                  </div>
                  <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                    <label>Video Introduction (Optional, 30-60 sec)</label>
                    <p
                      style={{
                        fontSize: "12px",
                        color: "var(--color-white-muted)",
                        marginBottom: "10px",
                      }}
                    >
                      A short video helps us verify your identity and showcases
                      your personality to clients.
                    </p>
                    <ImageUpload
                      key="video-intro"
                      onUpload={(url) => updateFormData("videoIntroUrl", url)}
                      currentImage={formData.videoIntroUrl}
                      folder="verification"
                      label="Upload Video"
                      accept="video/mp4,video/webm,video/quicktime"
                      usePublicApi={true}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: DYNAMIC PRICING */}
            {step === 4 && (
              <div className={styles.stepContent}>
                <h2 className={styles.stepTitle}>Set Your Pricing</h2>
                <p className={styles.stepHint}>
                  Set prices for the services you selected (
                  {allExpertise.length} services)
                </p>

                {allExpertise.length === 0 ? (
                  <div
                    style={{
                      padding: "40px",
                      textAlign: "center",
                      color: "var(--color-white-muted)",
                    }}
                  >
                    <Icons.Alert size={32} style={{ marginBottom: "16px" }} />
                    <p>
                      No services selected. Please go back and select at least
                      one expertise.
                    </p>
                  </div>
                ) : (
                  <div className={styles.grid}>
                    {allExpertise.map((exp) => (
                      <div key={exp} className={styles.priceGroup}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
                          <h3>{exp}</h3>
                          {formData.servicePortfolio[exp]?.length > 0 && (
                            <span style={{ fontSize: "12px", color: "#22c55e" }}>
                              ✓ {formData.servicePortfolio[exp].length} photos added
                            </span>
                          )}
                        </div>
                        
                        <div className={styles.priceInput}>
                          <span>₹</span>
                          <input
                            type="number"
                            value={formData.pricing[exp] || ""}
                            onChange={(e) => updatePricing(exp, e.target.value)}
                            placeholder="Price (INR)"
                            min="0"
                          />
                        </div>

                        {/* Portfolio Upload per Service */}
                        <div style={{ marginTop: "16px", borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "12px" }}>
                           <p style={{ fontSize: "12px", color: "var(--color-white-muted)", marginBottom: "8px" }}>
                              Add photos for {exp} (Optional, Max 5)
                           </p>
                           <ImageUpload
                              key={`portfolio-${exp}`}
                              onUpload={(url) => {
                                 setFormData(prev => {
                                    const current = prev.servicePortfolio[exp] || [];
                                    if (current.length >= 5) return prev;
                                    return {
                                       ...prev,
                                       servicePortfolio: {
                                          ...prev.servicePortfolio,
                                          [exp]: [...current, url]
                                       }
                                    };
                                 });
                              }}
                              currentImage="" // We don't show a single image preview here, we show the list below
                              folder="portfolio"
                              label="+ Add Photo"
                              usePublicApi={true}
                              showPreview={false} // Custom preview list below
                           />
                           
                           {/* Mini Gallery for this service */}
                           {formData.servicePortfolio[exp] && formData.servicePortfolio[exp].length > 0 && (
                              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "8px" }}>
                                 {formData.servicePortfolio[exp].map((url, idx) => (
                                    <div key={idx} style={{ position: "relative", width: "60px", height: "60px" }}>
                                       <img src={url} alt="Portfolio" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "4px" }} />
                                       <button
                                          type="button"
                                          onClick={() => {
                                             setFormData(prev => ({
                                                ...prev,
                                                servicePortfolio: {
                                                   ...prev.servicePortfolio,
                                                   [exp]: prev.servicePortfolio[exp].filter((_, i) => i !== idx)
                                                }
                                             }));
                                          }}
                                          style={{
                                             position: "absolute",
                                             top: "-5px",
                                             right: "-5px",
                                             background: "red",
                                             color: "white",
                                             borderRadius: "50%",
                                             width: "16px",
                                             height: "16px",
                                             display: "flex", // center content
                                             alignItems: "center",
                                             justifyContent: "center",
                                             fontSize: "10px",
                                             border: "none",
                                             cursor: "pointer"
                                          }}
                                       >
                                          ×
                                       </button>
                                    </div>
                                 ))}
                              </div>
                           )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className={styles.grid} style={{ marginTop: "24px" }}>
                  <div className={styles.formGroup}>
                    <label>Instagram Profile URL</label>
                    <input
                      type="url"
                      value={formData.instagram}
                      onChange={(e) =>
                        updateFormData("instagram", e.target.value)
                      }
                      placeholder="https://instagram.com/..."
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label>Facebook Page URL</label>
                    <input
                      type="url"
                      value={formData.facebook}
                      onChange={(e) =>
                        updateFormData("facebook", e.target.value)
                      }
                    />
                  </div>
                  <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                    <div className={styles.checkboxGroup}>
                      <label className={styles.checkbox}>
                        <input
                          type="checkbox"
                          checked={formData.offersCourses}
                          onChange={(e) =>
                            updateFormData("offersCourses", e.target.checked)
                          }
                        />
                        I offer makeup courses
                      </label>
                      <label className={styles.checkbox}>
                        <input
                          type="checkbox"
                          checked={formData.ownsSalon}
                          onChange={(e) =>
                            updateFormData("ownsSalon", e.target.checked)
                          }
                        />
                        I own a studio/salon
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className={styles.formNav}>
              {step > 1 && (
                <button
                  type="button"
                  onClick={prevStep}
                  className={styles.btnBack}
                >
                  Back
                </button>
              )}
              {step < totalSteps ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className={styles.btnNext}
                >
                  Continue
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={styles.btnSubmit}
                >
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </button>
              )}
            </div>
          </form>

          <div className={styles.infoBox}>
            <h3>Why Join Makeup Xperts?</h3>
            <ul>
              <li>Reach thousands of verified clients</li>
              <li>Manage your bookings with our easy dashboard</li>
              <li>Keep 80% of every booking</li>
              <li>Build your professional portfolio</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
