"use client";

import { useState, useEffect } from "react";
import ArtistPostCreator from "./ArtistPostCreator";
import { useSession } from "next-auth/react";

interface ArtistFeedProps {
  artistId: string; // The ID of the artist whose feed we are viewing
  artistUserId: string; // The User ID of the artist (to check ownership)
}

interface Post {
  id: string;
  content: string;
  createdAt: string;
  image?: string;
}

export default function ArtistFeed({
  artistId,
  artistUserId,
}: ArtistFeedProps) {
  const { data: session } = useSession();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  // Check if current user is the owner of this profile
  const isOwner = session?.user?.id && session.user.id === artistUserId;

  const fetchPosts = async () => {
    try {
      const res = await fetch(`/api/artists/${artistId}/posts`);
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (error) {
      console.error("Error fetching posts", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [artistId]);

  return (
    <div className="artist-feed">
      {isOwner && (
        <ArtistPostCreator artistId={artistId} onPostCreated={fetchPosts} />
      )}

      <h3
        style={{ color: "white", marginBottom: "1.5rem", fontSize: "1.4rem" }}
      >
        Latest Updates
      </h3>

      {loading ? (
        <div style={{ color: "rgba(255,255,255,0.5)" }}>Loading updates...</div>
      ) : posts.length === 0 ? (
        <div
          style={{
            background: "rgba(255,255,255,0.02)",
            padding: "2rem",
            borderRadius: "12px",
            textAlign: "center",
            color: "rgba(255,255,255,0.5)",
          }}
        >
          No updates yet.
        </div>
      ) : (
        <div
          style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}
        >
          {posts.map((post) => (
            <div
              key={post.id}
              style={{
                background: "rgba(255, 255, 255, 0.03)",
                borderRadius: "12px",
                padding: "1.5rem",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "1rem",
                }}
              >
                <span
                  style={{
                    color: "#C9A962",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    background: "rgba(201, 169, 98, 0.1)",
                    padding: "4px 8px",
                    borderRadius: "4px",
                  }}
                >
                  Update
                </span>
                <span
                  style={{
                    color: "rgba(255,255,255,0.4)",
                    fontSize: "0.85rem",
                  }}
                >
                  {new Date(post.createdAt).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
              <p
                style={{
                  color: "rgba(255,255,255,0.9)",
                  lineHeight: 1.6,
                  whiteSpace: "pre-wrap",
                }}
              >
                {post.content}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
