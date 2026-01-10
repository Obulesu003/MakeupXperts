"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import ImageUpload from "@/components/ImageUpload";

interface PortfolioManagerProps {
  artistId: string;
  onItemAdded?: () => void;
  services: string[];
}

export default function PortfolioManager({
  artistId,
  onItemAdded,
  services,
}: PortfolioManagerProps) {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(services[0] || "General");
  const [type, setType] = useState<"IMAGE" | "VIDEO">("IMAGE");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Ideally this component is only shown to the owner

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !category) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/artists/${artistId}/portfolio`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url,
          title,
          category,
          type,
        }),
      });

      if (res.ok) {
        setUrl("");
        setTitle("");
        // Reset to first service or keep current
        setCategory(services[0] || "General");
        setIsOpen(false);
        if (onItemAdded) onItemAdded();
      } else {
        alert("Failed to add item");
      }
    } catch (error) {
      console.error("Error adding portfolio item", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        style={{
          width: "100%",
          padding: "1rem",
          background: "rgba(255, 255, 255, 0.05)",
          border: "1px dashed rgba(255, 255, 255, 0.2)",
          borderRadius: "12px",
          color: "#C9A962",
          cursor: "pointer",
          marginBottom: "2rem",
          fontSize: "0.9rem",
          fontWeight: 600,
          transition: "all 0.2s",
        }}
        onMouseOver={(e) =>
          (e.currentTarget.style.background = "rgba(201, 169, 98, 0.1)")
        }
        onMouseOut={(e) =>
          (e.currentTarget.style.background = "rgba(255, 255, 255, 0.05)")
        }
      >
        + Add to Portfolio
      </button>
    );
  }

  return (
    <div
      style={{
        background: "rgba(0, 0, 0, 0.4)",
        border: "1px solid rgba(255, 255, 255, 0.1)",
        borderRadius: "12px",
        padding: "1.5rem",
        marginBottom: "2rem",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "1rem",
        }}
      >
        <h3 style={{ margin: 0, color: "white", fontSize: "1.1rem" }}>
          Add Portfolio Item
        </h3>
        <button
          onClick={() => setIsOpen(false)}
          style={{
            background: "transparent",
            border: "none",
            color: "rgba(255,255,255,0.5)",
            cursor: "pointer",
          }}
        >
          ✕
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
      >
        {/* Title */}
        <div>
          <label
            style={{
              display: "block",
              color: "rgba(255,255,255,0.6)",
              fontSize: "0.85rem",
              marginBottom: "0.5rem",
            }}
          >
            Title (Optional)
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Summer Bridal Look"
            style={{
              width: "100%",
              padding: "0.75rem",
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "8px",
              color: "white",
            }}
          />
        </div>

        {/* Image/Video Upload */}
        <div>
          <ImageUpload
            onUpload={(uploadedUrl) => setUrl(uploadedUrl)}
            label={`Upload Portfolio ${type === "VIDEO" ? "Video" : "Image"}`}
            folder="portfolio"
            accept={
              type === "VIDEO"
                ? "video/mp4,video/webm"
                : "image/jpeg,image/jpg,image/png,image/webp"
            }
          />
          {/* Hidden input to ensure URL is set for form submission logic if needed, although state is used directly */}
          <input type="hidden" value={url} required />
        </div>

        {/* Category & Type */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "1rem",
          }}
        >
          <div>
            <label
              style={{
                display: "block",
                color: "rgba(255,255,255,0.6)",
                fontSize: "0.85rem",
                marginBottom: "0.5rem",
              }}
            >
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{
                width: "100%",
                padding: "0.75rem",
                background: "rgba(0,0,0,0.5)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px",
                color: "white",
              }}
            >
              {services.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              style={{
                display: "block",
                color: "rgba(255,255,255,0.6)",
                fontSize: "0.85rem",
                marginBottom: "0.5rem",
              }}
            >
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as "IMAGE" | "VIDEO")}
              style={{
                width: "100%",
                padding: "0.75rem",
                background: "rgba(0,0,0,0.5)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px",
                color: "white",
              }}
            >
              <option value="IMAGE">Image</option>
              <option value="VIDEO">Video</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          style={{
            padding: "0.75rem",
            background: "linear-gradient(135deg, #C9A962 0%, #D4B978 100%)",
            border: "none",
            borderRadius: "8px",
            color: "black",
            fontWeight: 600,
            marginTop: "0.5rem",
            cursor: isSubmitting ? "not-allowed" : "pointer",
            opacity: isSubmitting ? 0.7 : 1,
          }}
        >
          {isSubmitting ? "Adding..." : "Add to Portfolio"}
        </button>
      </form>
    </div>
  );
}
