"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";
import Toast from "@/components/Toast";
import ImageUpload from "@/components/ImageUpload";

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
    serviceType: "",
    price: "",
    specialties: "",
    brands: "",
    instagram: "",
    facebook: "",
    profilePicture: "",
  });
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
        setFormData({
          fullName: data.fullName || "",
          city: data.city || "",
          experience: data.experience?.toString() || "",
          bio: data.bio || "",
          serviceType: data.serviceType || "",
          price: data.price?.toString() || "",
          specialties: data.specialties?.join(", ") || "",
          brands: data.brands?.join(", ") || "",
          instagram: data.instagram || "",
          facebook: data.facebook || "",
          profilePicture: data.profilePicture || "",
        });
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
          specialties: formData.specialties
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          brands: formData.brands
            .split(",")
            .map((b) => b.trim())
            .filter(Boolean),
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
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  if (loading) return <div className={styles.loading}>Loading...</div>;

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1>Edit Profile</h1>
        <button onClick={() => router.back()} className={styles.backButton}>
          Back
        </button>
      </header>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.section}>
          <h2>Basic Info</h2>
          <div className={styles.uploadSection}>
            <label>Profile Picture</label>
            <ImageUpload
              currentImage={formData.profilePicture}
              onUpload={(url) =>
                setFormData({ ...formData, profilePicture: url })
              }
              folder="artists"
              label="Change Photo"
            />
          </div>

          <div className={styles.grid}>
            <div className={styles.inputGroup}>
              <label>Full Name</label>
              <input
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>
            <div className={styles.inputGroup}>
              <label>City</label>
              <select
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
              >
                <option value="">Select City</option>
                <option value="Bangalore">Bangalore</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Delhi">Delhi</option>
              </select>
            </div>
            <div className={styles.inputGroup}>
              <label>Experience (Years)</label>
              <input
                type="number"
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>Bio</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={4}
            />
          </div>
        </div>

        <div className={styles.section}>
          <h2>Services & Pricing</h2>
          <div className={styles.grid}>
            <div className={styles.inputGroup}>
              <label>Primary Service</label>
              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                required
              >
                <option value="">Select Service</option>
                <option value="Bridal Makeup">Bridal Makeup</option>
                <option value="Party Makeup">Party Makeup</option>
                <option value="HD Makeup">HD Makeup</option>
                <option value="Airbrush Makeup">Airbrush Makeup</option>
              </select>
            </div>
            <div className={styles.inputGroup}>
              <label>Starting Price (₹)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className={styles.inputGroup}>
            <label>Specialties (comma separated)</label>
            <input
              name="specialties"
              value={formData.specialties}
              onChange={handleChange}
              placeholder="e.g. Bridal, Airbrush, Saree Draping"
            />
          </div>

          <div className={styles.inputGroup}>
            <label>Brands Used (comma separated)</label>
            <input
              name="brands"
              value={formData.brands}
              onChange={handleChange}
              placeholder="e.g. MAC, Huda Beauty, Bobbi Brown"
            />
          </div>
        </div>

        <div className={styles.section}>
          <h2>Social Media</h2>
          <div className={styles.grid}>
            <div className={styles.inputGroup}>
              <label>Instagram URL</label>
              <input
                name="instagram"
                value={formData.instagram}
                onChange={handleChange}
                placeholder="https://instagram.com/..."
              />
            </div>
            <div className={styles.inputGroup}>
              <label>Facebook URL</label>
              <input
                name="facebook"
                value={formData.facebook}
                onChange={handleChange}
                placeholder="https://facebook.com/..."
              />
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
        <Toast
          message={toastMessage}
          type="success"
          onClose={() => setShowToast(false)}
        />
      )}
    </div>
  );
}
