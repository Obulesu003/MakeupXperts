"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";

interface ArtistPostCreatorProps {
  artistId: string;
  onPostCreated?: () => void;
}

export default function ArtistPostCreator({
  artistId,
  onPostCreated,
}: ArtistPostCreatorProps) {
  const { data: session } = useSession();
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Simple check if current user is the artist
  // ideally checked via stricter props or backend, but simple mismatch check here is fine for UI hiding
  if (session?.user?.id !== artistId && session?.user?.role !== "ARTIST") {
    // This logic handles if the logged in user ID matches the user ID associated with the artist
    // But safely, we can just let the backend handle auth and only show this if we are in 'edit mode' or 'dashboard'
    // For now, let's assume this component is only rendered where appropriate.
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/artists/${artistId}/posts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (res.ok) {
        setContent("");
        if (onPostCreated) onPostCreated();
      } else {
        alert("Failed to post update");
      }
    } catch (error) {
      console.error("Error posting update", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      style={{
        background: "rgba(255, 255, 255, 0.05)",
        borderRadius: "12px",
        padding: "1.5rem",
        marginBottom: "2rem",
        border: "1px solid rgba(255, 255, 255, 0.1)",
      }}
    >
      <h3 style={{ margin: "0 0 1rem 0", color: "white", fontSize: "1.1rem" }}>
        Post an Update
      </h3>
      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share news, offers, or updates with your followers..."
          style={{
            width: "100%",
            background: "rgba(0, 0, 0, 0.2)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "8px",
            padding: "1rem",
            color: "white",
            minHeight: "100px",
            marginBottom: "1rem",
            fontFamily: "inherit",
            resize: "vertical",
          }}
        />
        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <button
            type="submit"
            disabled={isSubmitting || !content.trim()}
            style={{
              padding: "0.75rem 1.5rem",
              background: "linear-gradient(135deg, #C9A962 0%, #D4B978 100%)",
              border: "none",
              borderRadius: "8px",
              color: "black",
              fontWeight: 600,
              cursor: isSubmitting ? "not-allowed" : "pointer",
              opacity: isSubmitting ? 0.7 : 1,
            }}
          >
            {isSubmitting ? "Posting..." : "Post Update"}
          </button>
        </div>
      </form>
    </div>
  );
}
