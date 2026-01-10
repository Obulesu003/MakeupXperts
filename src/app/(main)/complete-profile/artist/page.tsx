"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import styles from "./page.module.css"; // Using premium styles
import { BANGALORE_LOCATIONS } from "@/lib/constants";
import ImageUpload from "@/components/ImageUpload";

// Expertise options matching registration page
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
const validateAadhaar = (aadhaar: string) =>
  /^\d{4}\s?\d{4}\s?\d{4}$/.test(aadhaar);

const stepLabels = ["Contact", "Profile", "Verification", "Pricing"];

export default function CompleteArtistProfilePage() {
  const router = useRouter();
  const { data: session, status, update } = useSession();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const totalSteps = 4;

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "Bangalore",
    area: "",
    instagram: "",
    facebook: "",
    experience: "",
    expertise: [] as string[],
    customExpertise: [] as string[],
    bio: "",
    aadhaarNumber: "",
    panNumber: "",
    profilePicture: "",
    aadhaarFrontUrl: "",
    aadhaarBackUrl: "",
    panCardUrl: "",
    certificationUrl: "",
    videoIntroUrl: "",
    pricing: {} as Record<string, string>,
    offersCourses: false,
    ownsSalon: false,
  });

  // Custom UI States
  const [isCustomArea, setIsCustomArea] = useState(false);
  const [newCustomExpertise, setNewCustomExpertise] = useState("");
  const customExpertiseRef = useRef<HTMLInputElement>(null);

  // Session & Redirect checks
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (status === "authenticated") {
      if (session?.user?.name && !formData.fullName) {
        setFormData((prev) => ({ ...prev, fullName: session.user?.name || "" }));
      }
      
      // If we want to check if profile is already complete:
      if ((session.user as any)?.isProfileComplete) {
        if ((session.user as any).role === "ARTIST") router.push("/dashboard");
        else router.push("/");
      }
    }
  }, [session, status, router, formData.fullName]);

  // Scroll to top when step changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  // --- Helper Functions ---
  const updateFormData = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleExpertiseChange = (exp: string) => {
    setFormData((prev) => {
      const isSelected = prev.expertise.includes(exp);
      const newExpertise = isSelected
        ? prev.expertise.filter((e) => e !== exp)
        : [...prev.expertise, exp];

      if (!isSelected && exp === "Other (Add Custom)") {
        setTimeout(() => {
          customExpertiseRef.current?.focus();
        }, 100);
      }

      return { ...prev, expertise: newExpertise };
    });
  };

  const addCustomExpertise = () => {
    if (
      newCustomExpertise.trim() &&
      !formData.customExpertise.includes(newCustomExpertise.trim())
    ) {
      setFormData((prev) => ({
        ...prev,
        customExpertise: [...prev.customExpertise, newCustomExpertise.trim()],
      }));
      setNewCustomExpertise("");
    }
  };

  const removeCustomExpertise = (exp: string) => {
    setFormData((prev) => ({
      ...prev,
      customExpertise: prev.customExpertise.filter((e) => e !== exp),
    }));
  };

  const updatePricing = (service: string, price: string) => {
    setFormData((prev) => ({
      ...prev,
      pricing: { ...prev.pricing, [service]: price },
    }));
  };

  // --- Validation ---
  const validateStep = (stepNum: number) => {
    if (stepNum === 1) {
      if (!formData.fullName.trim()) return "Full name is required.";
      if (!validatePhone(formData.phone)) return "Valid phone number required.";
      if (!formData.area) return "Please select your location.";
      if (!formData.address) return "Please enter your full address.";
    }
    if (stepNum === 2) {
      if (!formData.experience) return "Please enter years of experience.";
      if (
        formData.expertise.length === 0 &&
        formData.customExpertise.length === 0
      )
        return "Select at least one expertise.";
      if (!formData.bio) return "Please write a short bio.";
    }
    if (stepNum === 3) {
      if (!validateAadhaar(formData.aadhaarNumber))
        return "Valid 12-digit Aadhaar required.";
      // We enforce uploads for critical items
      if (!formData.profilePicture) return "Profile picture is required.";
      // Ideally ID proof should be required, but let's leave it optional for now to avoid blocking if user doesn't have it handy?
      // User requested "rigorous verification", so I should make it required.
      if (!formData.aadhaarFrontUrl || !formData.aadhaarBackUrl)
        return "ID Proof (Aadhaar Front & Back) upload is required.";
      if (!formData.panCardUrl) return "PAN Card upload is required.";
    }
    return null;
  };

  const nextStep = () => {
    const err = validateStep(step);
    if (err) {
      setError(err);
      return;
    }
    setError("");
    setStep((prev) => Math.min(prev + 1, totalSteps));
  };

  const prevStep = () => setStep((prev) => Math.max(prev - 1, 1));

  // --- Submit ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Final Validation check (Pricing)
    const allExpertise = [...formData.expertise, ...formData.customExpertise];
    const hasAtLeastOnePrice = allExpertise.some(
      (exp) => formData.pricing[exp] && parseFloat(formData.pricing[exp]) > 0,
    );

    if (!hasAtLeastOnePrice) {
      setError("Please set a price for at least one service.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/artist/complete-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          experience: parseInt(formData.experience) || 0,
          // Flatten pricing if needed by backend, or send as object
          // Backend likely expects specific fields like bridalPackage, bridalHD based on previous analysis
          // BUT since we are using dynamic pricing map on frontend, we should map it before sending or update backend to accept JSON.
          // Let's stick to the schema I saw in `api/artists/route.ts`: bridalHD, partyPackage etc.
          // I will do a best-effort mapping here.
          bridalPackage: formData.pricing["Bridal Makeup"] || null,
          bridalHD: formData.pricing["HD Makeup"] || null,
          partyPackage: formData.pricing["Party Makeup"] || null,
          bridalAirbrush: formData.pricing["Airbrush Makeup"] || null,
          // Send the full pricing object too if backend supports it? Or just relying on these keys.
          // I'll send the raw pricing object as well just in case I add a JSON field later.
          rawPricing: formData.pricing,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        await update();
        router.push("/dashboard");
      } else {
        const errorMsg = data.details 
          ? `Validation failed: ${data.details.map((d: any) => `${d.path.join('.')}: ${d.message}`).join(', ')}`
          : data.error || "Failed to complete profile";
        setError(errorMsg);
      }
    } catch (err) {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (status === "loading")
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );

  const allExpertise = [...formData.expertise, ...formData.customExpertise];

  return (
    <div className={styles.container}>
      <div className={styles.backgroundGlow} />

      <div className={styles.content}>
        <div className={styles.header}>
          <div className={styles.progress}>
            {stepLabels.map((label, i) => (
              <div
                key={label}
                className={`${styles.progressStep} ${step === i + 1 ? styles.active : ""} ${step > i + 1 ? styles.completed : ""}`}
              >
                <div className={styles.progressNumber}>
                  {step > i + 1 ? "✓" : i + 1}
                </div>
                <span className={styles.progressLabel}>{label}</span>
              </div>
            ))}
          </div>
          <h1 className={styles.title} style={{ marginTop: "20px" }}>
            Complete Artist Profile
          </h1>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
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

          {/* STEP 1: CONTACT */}
          {step === 1 && (
            <div className={styles.stepContent}>
              <div className={styles.formGroup}>
                <label>Full Name *</label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => updateFormData("fullName", e.target.value)}
                  required
                />
              </div>

              {/* Phone (No OTP) */}
              <div className={styles.formGroup}>
                <label>
                  Phone Number *
                </label>
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "center",
                  }}
                >
                  <div className={styles.phoneInput} style={{ flex: 1 }}>
                    <span className={styles.countryCode}>+91</span>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) =>
                        updateFormData(
                          "phone",
                          e.target.value.replace(/\D/g, "").slice(0, 10),
                        )
                      }
                      placeholder="10-digit number"
                      maxLength={10}
                    />
                  </div>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Area in Bangalore *</label>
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

              <div className={styles.formGroup}>
                <label>Full Address *</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => updateFormData("address", e.target.value)}
                  placeholder="Studio or Home Address"
                  rows={2}
                  required
                />
              </div>
            </div>
          )}

          {/* STEP 2: PROFILE */}
          {step === 2 && (
            <div className={styles.stepContent}>
              <div className={styles.formGroup}>
                <label>Years of Experience *</label>
                <input
                  type="number"
                  min="0"
                  value={formData.experience}
                  onChange={(e) => updateFormData("experience", e.target.value)}
                  placeholder="e.g. 5"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Expertise *</label>
                <div
                  className={styles.occasionGrid}
                  style={{
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(140px, 1fr))",
                  }}
                >
                  {EXPERTISE_OPTIONS.map((exp) => (
                    <button
                      key={exp}
                      type="button"
                      className={`${styles.occasionCard} ${formData.expertise.includes(exp) ? styles.selected : ""}`}
                      onClick={() => handleExpertiseChange(exp)}
                      style={{ fontSize: "12px", padding: "10px" }}
                    >
                      <span>{exp}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Bio *</label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => updateFormData("bio", e.target.value)}
                  placeholder="Tell clients about yourself..."
                  rows={4}
                  maxLength={500}
                />
              </div>

              {/* Custom Expertise */}
              <div className={styles.formGroup} style={{ marginTop: '10px' }}>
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
                      padding: "8px 16px",
                      background: "var(--color-gold)",
                      color: "black",
                      border: "none",
                      borderRadius: "6px",
                      fontWeight: 600,
                      cursor: "pointer",
                      fontSize: '12px'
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
                          padding: "4px 10px",
                          background: "var(--color-gold)",
                          color: "black",
                          borderRadius: "20px",
                          fontSize: "12px",
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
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
                            fontSize: "14px",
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

              <div className={styles.formGroup}>
                <label>Instagram Handle</label>
                <input
                  type="text"
                  value={formData.instagram}
                  onChange={(e) => updateFormData("instagram", e.target.value)}
                  placeholder="@username"
                />
              </div>
            </div>
          )}

          {/* STEP 3: VERIFICATION */}
          {step === 3 && (
            <div className={styles.stepContent}>
              <div className={styles.formGroup}>
                <label>Aadhaar Number *</label>
                <input
                  type="text"
                  value={formData.aadhaarNumber}
                  onChange={(e) =>
                    updateFormData(
                      "aadhaarNumber",
                      e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 12)
                        .replace(/(\d{4})(?=\d)/g, "$1 "),
                    )
                  }
                  placeholder="XXXX XXXX XXXX"
                />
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
              <div className={styles.formGroup}>
                <label>Profile Picture</label>
                <ImageUpload
                  key="profile-picture"
                  onUpload={(url) => updateFormData("profilePicture", url)}
                  currentImage={formData.profilePicture}
                  folder="profiles"
                  label="Upload Photo"
                />
              </div>
              <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                <label>Aadhaar Card Front</label>
                <ImageUpload
                  key="aadhaar-front"
                  onUpload={(url) => updateFormData("aadhaarFrontUrl", url)}
                  currentImage={formData.aadhaarFrontUrl}
                  folder="verification"
                  label="Upload Front Side"
                />
              </div>
              <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                <label>Aadhaar Card Back</label>
                <ImageUpload
                  key="aadhaar-back"
                  onUpload={(url) => updateFormData("aadhaarBackUrl", url)}
                  currentImage={formData.aadhaarBackUrl}
                  folder="verification"
                  label="Upload Back Side"
                />
              </div>
              <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                <label>PAN Card Image</label>
                <ImageUpload
                  key="pan-card"
                  onUpload={(url) => updateFormData("panCardUrl", url)}
                  currentImage={formData.panCardUrl}
                  folder="verification"
                  label="Upload PAN Card"
                />
              </div>
              <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                <label>Makeup Certification (Optional)</label>
                <ImageUpload
                  key="certification"
                  onUpload={(url) => updateFormData("certificationUrl", url)}
                  currentImage={formData.certificationUrl}
                  folder="verification"
                  label="Select Certificate"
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
                  accept="video/mp4,video/webm"
                />
              </div>
            </div>
          )}

          {/* STEP 4: PRICING */}
          {step === 4 && (
            <div className={styles.stepContent}>
              <h3 style={{ marginBottom: "20px", fontSize: "16px" }}>
                Set Pricing for Selected Services
              </h3>
              {allExpertise.length === 0 ? (
                <p>Please go back and select expertise first.</p>
              ) : (
                <div className={styles.grid2} style={{ gap: "15px" }}>
                  {allExpertise.map((exp) => (
                    <div key={exp} className={styles.formGroup}>
                      <label>{exp}</label>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <span>₹</span>
                        <input
                          type="number"
                          value={formData.pricing[exp] || ""}
                          onChange={(e) => updatePricing(exp, e.target.value)}
                          placeholder="Price"
                          min="0"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          <div
            className={styles.actionButtons}
            style={{ display: "flex", gap: "10px", marginTop: "20px" }}
          >
            {step > 1 && (
              <button
                type="button"
                onClick={prevStep}
                className={styles.secondaryBtn}
                style={{
                  background: "#444",
                  color: "white",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Back
              </button>
            )}

            {step < totalSteps ? (
              <button
                type="button"
                onClick={nextStep}
                className={styles.primaryBtn}
                style={{
                  background: "#daa520",
                  color: "black",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  flex: 1,
                  fontWeight: "bold",
                }}
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className={styles.submitBtn}
                style={{
                  background: "#daa520",
                  color: "black",
                  padding: "12px 24px",
                  borderRadius: "8px",
                  border: "none",
                  cursor: "pointer",
                  flex: 1,
                  fontWeight: "bold",
                }}
              >
                {loading ? "Submitting..." : "Complete Profile"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
