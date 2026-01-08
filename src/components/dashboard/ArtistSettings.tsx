"use client";

import { useState, useEffect } from "react";
import styles from "./ArtistSettings.module.css";
import ImageUpload from "@/components/ImageUpload";
import { Icons } from "@/components/Icons";
import Toast from "@/components/Toast";

import { BANGALORE_LOCATIONS } from "@/lib/constants";

interface ArtistSettingsProps {
  onSuccess?: () => void;
}

export default function ArtistSettings({ onSuccess }: ArtistSettingsProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<any>({});
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [isCustomArea, setIsCustomArea] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/artist/profile");
      if (res.ok) {
        const data = await res.json();
        setFormData(data);
        if (data.area && !BANGALORE_LOCATIONS.includes(data.area)) {
          setIsCustomArea(true);
        }
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value, type } = e.target;

    // Handle nested social links
    if (name.startsWith("social.")) {
      const socialKey = name.split(".")[1];
      setFormData((prev: any) => ({
        ...prev,
        socialLinks: {
          ...prev.socialLinks,
          [socialKey]: value,
        },
      }));
      return;
    }

    // Handle checkboxes
    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev: any) => ({ ...prev, [name]: checked }));
      return;
    }

    // Handle number inputs
    if (type === "number") {
      setFormData((prev: any) => ({ ...prev, [name]: parseFloat(value) || 0 }));
      return;
    }

    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleAreaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === "Other") {
      setIsCustomArea(true);
      setFormData((prev: any) => ({ ...prev, area: "" }));
    } else {
      setIsCustomArea(false);
      setFormData((prev: any) => ({ ...prev, area: val }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch("/api/artist/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Failed to update");

      setToastMessage("Profile updated successfully");
      setToastType("success");
      setShowToast(true);
      if (onSuccess) onSuccess();
    } catch (error) {
      setToastMessage("Failed to save changes");
      setToastType("error");
      setShowToast(true);
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div
        style={{ display: "flex", justifyContent: "center", padding: "4rem" }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            border: "3px solid rgba(255,255,255,0.1)",
            borderTopColor: "#d4af37",
            borderRadius: "50%",
            animation: "spin 1s linear infinite",
          }}
        />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );

  return (
    <div className={styles.container}>
      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <Icons.User size={20} style={{ color: "var(--color-gold)" }} />
            Basic Information
          </h3>
          <div className={styles.grid}>
            <div className={styles.fullWidth}>
              <label className={styles.label}>Profile Picture</label>
              <ImageUpload
                onUpload={(url) =>
                  setFormData({ ...formData, profilePicture: url })
                }
                currentImage={formData.profilePicture}
                label="Change Profile Photo"
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Phone Number</label>
              <input
                name="phone"
                value={formData.phone || ""}
                onChange={handleChange}
                className={styles.input}
                placeholder="+91 98765 43210"
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>City</label>
              <input
                name="city"
                value={formData.city || ""}
                onChange={handleChange}
                className={styles.input}
                placeholder="e.g. Bangalore"
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Area in Bangalore</label>
              <div
                style={{
                  display: "flex",
                  gap: "0.5rem",
                  flexDirection: "column",
                }}
              >
                <select
                  name="area"
                  value={isCustomArea ? "Other" : formData.area || ""}
                  onChange={handleAreaChange}
                  className={styles.input}
                >
                  <option value="">Select Area</option>
                  {BANGALORE_LOCATIONS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
                {isCustomArea && (
                  <input
                    name="area"
                    value={formData.area || ""}
                    onChange={handleChange}
                    className={styles.input}
                    placeholder="Enter your specific area"
                  />
                )}
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Years of Experience</label>
              <input
                type="number"
                name="experience"
                value={formData.experience || 0}
                onChange={handleChange}
                className={styles.input}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Brands Used</label>
              <input
                name="brandsUsed"
                value={formData.brandsUsed || ""}
                onChange={handleChange}
                className={styles.input}
                placeholder="MAC, Huda Beauty, etc."
              />
            </div>

            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
              <label className={styles.label}>Bio</label>
              <textarea
                name="bio"
                value={formData.bio || ""}
                onChange={handleChange}
                className={styles.textarea}
                placeholder="Tell clients about yourself..."
              />
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <Icons.Tag size={20} style={{ color: "var(--color-gold)" }} />
            Service Pricing (₹)
          </h3>
          <div className={styles.grid}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Bridal Package</label>
              <input
                type="number"
                name="bridalPackage"
                value={formData.bridalPackage || ""}
                onChange={handleChange}
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Party Makeup</label>
              <input
                type="number"
                name="partyPackage"
                value={formData.partyPackage || ""}
                onChange={handleChange}
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>HD Makeup</label>
              <input
                type="number"
                name="bridalHD"
                value={formData.bridalHD || ""}
                onChange={handleChange}
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Airbrush Makeup</label>
              <input
                type="number"
                name="bridalAirbrush"
                value={formData.bridalAirbrush || ""}
                onChange={handleChange}
                className={styles.input}
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Guest Makeup</label>
              <input
                type="number"
                name="guestMakeup"
                value={formData.guestMakeup || ""}
                onChange={handleChange}
                className={styles.input}
              />
            </div>
          </div>
        </div>

        {/* Social Media */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <Icons.Share size={20} style={{ color: "var(--color-gold)" }} />
            Social Media
          </h3>
          <div className={styles.grid}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Instagram URL</label>
              <input
                name="social.instagram"
                value={formData.socialLinks?.instagram || ""}
                onChange={handleChange}
                className={styles.input}
                placeholder="https://instagram.com/yourhandle"
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Facebook URL</label>
              <input
                name="social.facebook"
                value={formData.socialLinks?.facebook || ""}
                onChange={handleChange}
                className={styles.input}
                placeholder="https://facebook.com/yourpage"
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>YouTube URL</label>
              <input
                name="social.youtube"
                value={formData.socialLinks?.youtube || ""}
                onChange={handleChange}
                className={styles.input}
                placeholder="https://youtube.com/channel/..."
              />
            </div>
            <div className={styles.formGroup}>
              <label className={styles.label}>Website / Portfolio</label>
              <input
                name="social.website"
                value={formData.socialLinks?.website || ""}
                onChange={handleChange}
                className={styles.input}
                placeholder="https://yourwebsite.com"
              />
            </div>
          </div>
        </div>

        {/* Custom Services */}
        <div className={styles.section}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "2rem",
            }}
          >
            <h3
              className={styles.sectionTitle}
              style={{ margin: 0, border: "none", padding: 0 }}
            >
              <Icons.Star size={24} style={{ color: "var(--color-gold)" }} />
              Custom Services
            </h3>
            <button
              type="button"
              onClick={() => {
                const current = formData.customServices || [];
                setFormData({
                  ...formData,
                  customServices: [
                    ...current,
                    { name: "", price: 0, description: "" },
                  ],
                });
              }}
              className={styles.addButton}
            >
              <Icons.Star size={16} /> Add Service
            </button>
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {(formData.customServices || []).map(
              (service: any, index: number) => (
                <div key={index} className={styles.serviceRow}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Service Name</label>
                    <input
                      value={service.name}
                      onChange={(e) => {
                        const newServices = [
                          ...(formData.customServices || []),
                        ];
                        newServices[index].name = e.target.value;
                        setFormData({
                          ...formData,
                          customServices: newServices,
                        });
                      }}
                      className={styles.input}
                      placeholder="e.g. Saree Draping"
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Price (₹)</label>
                    <input
                      type="number"
                      value={service.price}
                      onChange={(e) => {
                        const newServices = [
                          ...(formData.customServices || []),
                        ];
                        newServices[index].price =
                          parseFloat(e.target.value) || 0;
                        setFormData({
                          ...formData,
                          customServices: newServices,
                        });
                      }}
                      className={styles.input}
                    />
                  </div>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>
                      Description (Optional)
                    </label>
                    <input
                      value={service.description || ""}
                      onChange={(e) => {
                        const newServices = [
                          ...(formData.customServices || []),
                        ];
                        newServices[index].description = e.target.value;
                        setFormData({
                          ...formData,
                          customServices: newServices,
                        });
                      }}
                      className={styles.input}
                      placeholder="Details..."
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const newServices = (
                        formData.customServices || []
                      ).filter((_: any, i: number) => i !== index);
                      setFormData({ ...formData, customServices: newServices });
                    }}
                    className={styles.removeButton}
                    title="Remove Service"
                  >
                    <Icons.Close size={20} />
                  </button>
                </div>
              ),
            )}
            {(formData.customServices || []).length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "3rem",
                  background: "rgba(255,255,255,0.02)",
                  borderRadius: "12px",
                  border: "1px dashed rgba(255,255,255,0.1)",
                }}
              >
                <p
                  style={{
                    color: "rgba(255,255,255,0.4)",
                    fontStyle: "italic",
                  }}
                >
                  No custom services added yet. Click &quot;+ Add Service&quot; to list
                  additional offerings.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Features */}
        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>
            <Icons.Star size={20} style={{ color: "var(--color-gold)" }} />
            Additional Features
          </h3>
          <div className={styles.grid}>
            <div className={styles.checkboxGroup}>
              <input
                type="checkbox"
                name="offersCourses"
                checked={formData.offersCourses || false}
                onChange={handleChange}
                className={styles.checkbox}
              />
              <label>I offer makeup courses/workshops</label>
            </div>
            <div className={styles.checkboxGroup}>
              <input
                type="checkbox"
                name="ownsSalon"
                checked={formData.ownsSalon || false}
                onChange={handleChange}
                className={styles.checkbox}
              />
              <label>I own a salon or studio space</label>
            </div>
          </div>
        </div>

        <div className={styles.buttonContainer}>
          <button type="submit" disabled={saving} className={styles.saveButton}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      {showToast && (
        <Toast
          message={toastMessage}
          type={toastType}
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
