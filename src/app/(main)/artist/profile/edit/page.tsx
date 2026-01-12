"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import styles from "./page.module.css";
import Toast from "@/components/Toast";
import ImageUpload from "@/components/ImageUpload";

interface CustomService {
  name: string;
  price: number;
  description?: string;
}

export default function ArtistProfileEdit() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    city: "",
    experience: "",
    bio: "",
    specialties: "",
    brands: "",
    instagram: "",
    facebook: "",
    profilePicture: "",
    videoIntroUrl: "",
    // Standard Pricing
    bridalPackage: "",
    bridalHD: "",
    bridalAirbrush: "",
    partyPackage: "",
    partyHD: "",
    partyAirbrush: "",
    guestMakeup: "",
    bridalMehndi: "",
  });
  const [customServices, setCustomServices] = useState<CustomService[]>([]);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  useEffect(() => {
    if (status === "authenticated") {
      fetchProfile();
    } else if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status]);

  const fetchProfile = async () => {
    try {
      const res = await fetch(`/api/artists/manage/${session?.user?.id}`);
      if (res.ok) {
        const data = await res.json();
        let socialLinks = {};
        try {
          socialLinks = data.socialLinks ? JSON.parse(data.socialLinks) : {};
        } catch (e) { /* ignore parse errors */ }

        let parsedCustomServices: CustomService[] = [];
        try {
          parsedCustomServices = data.customServices ? JSON.parse(data.customServices) : [];
        } catch (e) { /* ignore parse errors */ }

        setFormData({
          fullName: data.fullName || "",
          city: data.city || "",
          experience: data.experience?.toString() || "",
          bio: data.bio || "",
          specialties: data.expertise || "",
          brands: data.brandsUsed || "",
          instagram: (socialLinks as any).instagram || "",
          facebook: (socialLinks as any).facebook || "",
          profilePicture: data.profilePicture || "",
          videoIntroUrl: data.videoIntroUrl || "",
          bridalPackage: data.bridalPackage?.toString() || "",
          bridalHD: data.bridalHD?.toString() || "",
          bridalAirbrush: data.bridalAirbrush?.toString() || "",
          partyPackage: data.partyPackage?.toString() || "",
          partyHD: data.partyHD?.toString() || "",
          partyAirbrush: data.partyAirbrush?.toString() || "",
          guestMakeup: data.guestMakeup?.toString() || "",
          bridalMehndi: data.bridalMehndi?.toString() || "",
        });
        setCustomServices(parsedCustomServices);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const response = await fetch(`/api/artists/manage/${session?.user?.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          specialties: formData.specialties.split(",").map((s) => s.trim()).filter(Boolean),
          customServices: customServices,
        }),
      });

      if (response.ok) {
        setToastMessage("Profile updated successfully!");
        setShowToast(true);
      } else {
        throw new Error("Update failed");
      }
    } catch (error) {
      setToastMessage("Failed to update profile");
      setShowToast(true);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const clearPrice = (fieldName: string) => {
    setFormData({ ...formData, [fieldName]: "" });
  };

  // Reusable component for pricing inputs with clear button
  const PriceInput = ({ name, label }: { name: string; label: string }) => (
    <div className={styles.inputGroup}>
      <label>{label}</label>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <input 
          type="number" 
          name={name} 
          value={(formData as any)[name]} 
          onChange={handleChange} 
          placeholder="₹"
          style={{ flex: 1 }}
        />
        {(formData as any)[name] && (
          <button
            type="button"
            onClick={() => clearPrice(name)}
            style={{
              background: "rgba(239, 68, 68, 0.1)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              color: "#ef4444",
              padding: "0 0.75rem",
              borderRadius: "8px",
              cursor: "pointer",
              fontSize: "0.8rem"
            }}
            title="Remove this service"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );

  const addCustomService = () => {
    setCustomServices([...customServices, { name: "", price: 0, description: "" }]);
  };

  const updateCustomService = (index: number, field: keyof CustomService, value: string | number) => {
    const updated = [...customServices];
    updated[index] = { ...updated[index], [field]: value };
    setCustomServices(updated);
  };

  const removeCustomService = (index: number) => {
    setCustomServices(customServices.filter((_, i) => i !== index));
  };

  if (loading) return <div className={styles.loading}>Loading...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Edit Profile</h1>
        <Link href="/dashboard" className={styles.backButton}>
          ← Back to Dashboard
        </Link>
      </header>

      <form onSubmit={handleSubmit} className={styles.form}>
        {/* Basic Info Section */}
        <div className={styles.section}>
          <h2>Basic Info</h2>
          <div className={styles.uploadSection}>
            <label>Profile Picture</label>
            <ImageUpload
              currentImage={formData.profilePicture}
              onUpload={(url) => setFormData({ ...formData, profilePicture: url })}
              folder="artists"
              label="Change Photo"
            />
          </div>

          <div className={styles.uploadSection}>
            <label>Video Introduction</label>
            <ImageUpload
              currentImage={formData.videoIntroUrl}
              onUpload={(url) => setFormData({ ...formData, videoIntroUrl: url })}
              folder="artists"
              label="Change Video"
              accept="video/mp4,video/webm"
            />
          </div>

          <div className={styles.grid}>
            <div className={styles.inputGroup}>
              <label>Full Name</label>
              <input name="fullName" value={formData.fullName} onChange={handleChange} required />
            </div>
            <div className={styles.inputGroup}>
              <label>City</label>
              <select name="city" value={formData.city} onChange={handleChange} required>
                <option value="">Select City</option>
                <option value="Bangalore">Bangalore</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Delhi">Delhi</option>
              </select>
            </div>
            <div className={styles.inputGroup}>
              <label>Experience (Years)</label>
              <input type="number" name="experience" value={formData.experience} onChange={handleChange} required />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>Bio</label>
            <textarea name="bio" value={formData.bio} onChange={handleChange} rows={4} />
          </div>
           <div className={styles.inputGroup}>
            <label>Specialties (comma separated)</label>
            <input name="specialties" value={formData.specialties} onChange={handleChange} placeholder="e.g. Bridal, Airbrush, Saree Draping" />
          </div>
          <div className={styles.inputGroup}>
            <label>Brands Used (comma separated)</label>
            <input name="brands" value={formData.brands} onChange={handleChange} placeholder="e.g. MAC, Huda Beauty, Bobbi Brown" />
          </div>
        </div>

        {/* Standard Services Pricing Section */}
        <div className={styles.section}>
          <h2>Standard Services Pricing</h2>
          <p style={{ color: "#888", fontSize: "0.9rem", marginBottom: "1.5rem" }}>Set prices in ₹. Click ✕ to remove a service you don't offer.</p>
          
          <h3 style={{ color: "#d4af37", marginBottom: "1rem", fontSize: "1rem" }}>Bridal</h3>
          <div className={styles.grid}>
            <PriceInput name="bridalPackage" label="Bridal Normal" />
            <PriceInput name="bridalHD" label="Bridal HD" />
            <PriceInput name="bridalAirbrush" label="Bridal Airbrush" />
          </div>

          <h3 style={{ color: "#d4af37", marginBottom: "1rem", marginTop: "1.5rem", fontSize: "1rem" }}>Party & Other</h3>
          <div className={styles.grid}>
            <PriceInput name="partyPackage" label="Party Normal" />
            <PriceInput name="partyHD" label="Party HD" />
            <PriceInput name="partyAirbrush" label="Party Airbrush" />
            <PriceInput name="guestMakeup" label="Guest Makeup" />
            <PriceInput name="bridalMehndi" label="Bridal Mehndi" />
          </div>
        </div>

        {/* Custom Services Section */}
        <div className={styles.section}>
          <h2>Custom Services</h2>
          <p style={{ color: "#888", fontSize: "0.9rem", marginBottom: "1.5rem" }}>Add any special services you offer (e.g., Haldi Look, Draping, Engagement)</p>
          
          {customServices.map((service, index) => (
            <div key={index} style={{ display: "grid", gridTemplateColumns: "2fr 1fr auto", gap: "1rem", marginBottom: "1rem", alignItems: "end" }}>
              <div className={styles.inputGroup}>
                <label>Service Name</label>
                <input
                  value={service.name}
                  onChange={(e) => updateCustomService(index, "name", e.target.value)}
                  placeholder="e.g. Haldi Look"
                />
              </div>
              <div className={styles.inputGroup}>
                <label>Price (₹)</label>
                <input
                  type="number"
                  value={service.price || ""}
                  onChange={(e) => updateCustomService(index, "price", parseFloat(e.target.value) || 0)}
                  placeholder="₹"
                />
              </div>
              <button
                type="button"
                onClick={() => removeCustomService(index)}
                style={{
                  background: "rgba(239, 68, 68, 0.1)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  color: "#ef4444",
                  padding: "0.75rem",
                  borderRadius: "8px",
                  cursor: "pointer",
                  marginBottom: "0.5rem"
                }}
              >
                ✕
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addCustomService}
            style={{
              width: "100%",
              padding: "0.75rem",
              background: "rgba(255,255,255,0.02)",
              border: "1px dashed rgba(255,255,255,0.2)",
              color: "#d4af37",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: 500
            }}
          >
            + Add Custom Service
          </button>
        </div>

        {/* Social Media Section */}
        <div className={styles.section}>
          <h2>Social Media</h2>
          <div className={styles.grid}>
            <div className={styles.inputGroup}>
              <label>Instagram URL</label>
              <input name="instagram" value={formData.instagram} onChange={handleChange} placeholder="https://instagram.com/..." />
            </div>
            <div className={styles.inputGroup}>
              <label>Facebook URL</label>
              <input name="facebook" value={formData.facebook} onChange={handleChange} placeholder="https://facebook.com/..." />
            </div>
          </div>
        </div>

        <div className={styles.actions}>
          <button type="submit" className={styles.saveButton} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      {showToast && (
        <Toast message={toastMessage} type="success" onClose={() => setShowToast(false)} />
      )}
    </div>
  );
}
