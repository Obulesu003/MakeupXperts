"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

interface FollowButtonProps {
  artistId: string;
}

export default function FollowButton({ artistId }: FollowButtonProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session) {
      checkFollowStatus();
    } else {
      setLoading(false);
    }
  }, [session, artistId]);

  const checkFollowStatus = async () => {
    try {
      const res = await fetch(`/api/user/follow?artistId=${artistId}`);
      if (res.ok) {
        const data = await res.json();
        setIsFollowing(data.following);
      }
    } catch (error) {
      console.error("Error checking follow status", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFollow = async () => {
    if (!session) {
      router.push("/login");
      return;
    }

    // Optimistic update
    const previousState = isFollowing;
    setIsFollowing(!isFollowing);

    try {
      const res = await fetch("/api/user/follow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artistId }),
      });

      if (!res.ok) {
        // Revert on failure
        setIsFollowing(previousState);
      }
    } catch (error) {
      setIsFollowing(previousState);
      console.error("Error toggling follow", error);
    }
  };

  if (loading) return null; // Or a skeleton

  return (
    <button
      onClick={toggleFollow}
      style={{
        padding: "0.6rem 1.2rem",
        borderRadius: "8px",
        border:
          "1px solid " + (isFollowing ? "rgba(255,255,255,0.2)" : "#C9A962"),
        background: isFollowing
          ? "rgba(255,255,255,0.05)"
          : "rgba(201, 169, 98, 0.1)",
        color: isFollowing ? "rgba(255,255,255,0.8)" : "#C9A962",
        fontWeight: 600,
        fontSize: "0.9rem",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        transition: "all 0.2s",
      }}
    >
      {isFollowing ? (
        <>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" />
          </svg>
          Following
        </>
      ) : (
        <>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
          </svg>
          Follow
        </>
      )}
    </button>
  );
}
