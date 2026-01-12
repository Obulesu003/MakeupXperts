"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import ImageUpload from "@/components/ImageUpload";
import { Icons } from "@/components/Icons";
import styles from "./PortfolioManager.module.css";

interface PortfolioManagerProps {
  artistId: string;
  onItemAdded?: () => void;
  services: string[];
}

type UploadMode = "IMAGE" | "TRANSFORMATION" | "VIDEO";

export default function PortfolioManager({
  artistId,
  onItemAdded,
  services,
}: PortfolioManagerProps) {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  
  // Form State
  const [mode, setMode] = useState<UploadMode>("IMAGE");
  const [url, setUrl] = useState("");
  const [beforeUrl, setBeforeUrl] = useState("");
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState(services[0] || "General");
  const [isFeatured, setIsFeatured] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const resetForm = () => {
    setUrl("");
    setBeforeUrl("");
    setTitle("");
    setCaption("");
    setIsFeatured(false);
    setMode("IMAGE");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    if (mode === "TRANSFORMATION" && !beforeUrl) return;

    setIsSubmitting(true);
    setError("");
    try {
      const res = await fetch(`/api/artists/${artistId}/portfolio`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          beforeImage: mode === "TRANSFORMATION" ? beforeUrl : null,
          title,
          caption,
          category,
          type: mode === "VIDEO" ? "VIDEO" : "IMAGE",
          featured: isFeatured,
        }),
      });

      if (res.ok) {
        resetForm();
        setIsOpen(false);
        if (onItemAdded) onItemAdded();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to add item");
      }
    } catch (error) {
      console.error("Error adding portfolio item", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={styles.portfolioContainer}
        style={{
          width: "100%",
          padding: "1.5rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "0.5rem",
          cursor: "pointer",
          border: "1px dashed rgba(255,255,255,0.2)",
          background: "rgba(255,255,255,0.02)",
          color: "#d4af37",
          fontSize: "1rem",
          fontWeight: 600,
          transition: "all 0.2s"
        }}
      >
        <span style={{ fontSize: "1.5rem" }}>+</span> Add to Portfolio
      </button>
    );
  }

  return (
    <div className={styles.portfolioContainer}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h2 style={{ margin: 0 }}>Pro Studio Upload</h2>
        <button 
          onClick={() => setIsOpen(false)}
          style={{ background: "transparent", border: "none", color: "#666", cursor: "pointer", fontSize: "1.5rem" }}
        >
          ✕
        </button>
      </div>

      {/* Mode Tabs */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "1rem" }}>
        <button
          onClick={() => setMode("IMAGE")}
          style={{
            background: mode === "IMAGE" ? "#d4af37" : "transparent",
            color: mode === "IMAGE" ? "#000" : "#888",
            border: "none",
            padding: "0.5rem 1rem",
            borderRadius: "20px",
            cursor: "pointer",
            fontWeight: 600,
            transition: "all 0.2s"
          }}
        >
          Single Image
        </button>
        <button
          onClick={() => setMode("TRANSFORMATION")}
          style={{
            background: mode === "TRANSFORMATION" ? "#d4af37" : "transparent",
            color: mode === "TRANSFORMATION" ? "#000" : "#888",
            border: "none",
            padding: "0.5rem 1rem",
            borderRadius: "20px",
            cursor: "pointer",
            fontWeight: 600,
            transition: "all 0.2s"
          }}
        >
          Before & After
        </button>
        <button
          onClick={() => setMode("VIDEO")}
          style={{
            background: mode === "VIDEO" ? "#d4af37" : "transparent",
            color: mode === "VIDEO" ? "#000" : "#888",
            border: "none",
            padding: "0.5rem 1rem",
            borderRadius: "20px",
            cursor: "pointer",
            fontWeight: 600,
            transition: "all 0.2s"
          }}
        >
          Video / Reel
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        
        {/* Upload Area */}
        <div style={{ display: "flex", gap: "1.5rem", flexDirection: mode === "TRANSFORMATION" ? "row" : "column" }}>
            {mode === "TRANSFORMATION" && (
                <div style={{ flex: 1 }}>
                     <label style={{ display: "block", marginBottom: "0.5rem", color: "#888", fontSize: "0.9rem" }}>
                        Before Image
                     </label>
                    <ImageUpload
                        onUpload={setBeforeUrl}
                        label="Upload Before Shot"
                        folder="portfolio"
                    />
                </div>
            )}
            <div style={{ flex: 1 }}>
                <label style={{ display: "block", marginBottom: "0.5rem", color: "#888", fontSize: "0.9rem" }}>
                    {mode === "TRANSFORMATION" ? "After Image" : mode === "VIDEO" ? "Video File" : "Image"}
                </label>
                <ImageUpload
                    onUpload={setUrl}
                    label={mode === "VIDEO" ? "Upload Video" : "Upload Image"}
                    folder="portfolio"
                    accept={mode === "VIDEO" ? "video/mp4,video/webm" : undefined}
                />
            </div>
        </div>

        {/* Details Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
            <div>
                <label style={{ display: "block", marginBottom: "0.5rem", color: "#888", fontSize: "0.9rem" }}>Title</label>
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Traditional Red Bridal"
                    style={{
                        width: "100%",
                        padding: "0.75rem",
                        background: "rgba(255,255,255,0.05)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "8px",
                        color: "white",
                        outline: "none"
                    }}
                />
            </div>
            <div>
                <label style={{ display: "block", marginBottom: "0.5rem", color: "#888", fontSize: "0.9rem" }}>Category</label>
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                     style={{
                        width: "100%",
                        padding: "0.75rem",
                        background: "rgba(0,0,0,0.8)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: "8px",
                        color: "white",
                        outline: "none"
                    }}
                >
                    {services.map(s => <option key={s} value={s}>{s}</option>)}
                     <option value="General">General</option>
                </select>
            </div>
        </div>

        <div>
            <label style={{ display: "block", marginBottom: "0.5rem", color: "#888", fontSize: "0.9rem" }}>Caption / Products Used</label>
            <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Mention the look details, products used, or inspiration..."
                rows={3}
                style={{
                    width: "100%",
                    padding: "0.75rem",
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: "white",
                    outline: "none",
                    fontFamily: "inherit"
                }}
            />
        </div>

        {/* Feature Toggle */}
        <div 
            onClick={() => setIsFeatured(!isFeatured)}
            style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "0.75rem", 
                cursor: "pointer",
                padding: "0.75rem",
                borderRadius: "8px",
                background: isFeatured ? "rgba(201, 169, 98, 0.1)" : "transparent",
                border: "1px solid " + (isFeatured ? "#C9A962" : "rgba(255,255,255,0.1)"),
                transition: "all 0.2s"
            }}
        >
            <div style={{ 
                color: isFeatured ? "#C9A962" : "#666", 
                fontSize: "1.2rem" 
            }}>
                ★
            </div>
            <div>
                <div style={{ color: isFeatured ? "#C9A962" : "#fff", fontWeight: 500 }}>Feature this item</div>
                <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.8rem" }}>Pin this to the top of your portfolio</div>
            </div>
        </div>

        {error && (
          <div style={{ color: "#ef4444", fontSize: "0.9rem", marginTop: "1rem", textAlign: "center" }}>
            {error}
          </div>
        )}
        
        <button
            type="submit"
            disabled={isSubmitting}
            style={{
                width: "100%",
                padding: "1rem",
                background: "linear-gradient(135deg, #d4af37 0%, #b4932a 100%)",
                border: "none",
                borderRadius: "8px",
                color: "#000",
                fontWeight: 700,
                fontSize: "1rem",
                cursor: isSubmitting ? "not-allowed" : "pointer",
                opacity: isSubmitting ? 0.7 : 1,
                marginTop: "1rem"
            }}
        >
            {isSubmitting ? "Uploading to Studio..." : "Add to Portfolio"}
        </button>

      </form>
    </div>
  );
}
