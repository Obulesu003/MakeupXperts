"use client";

import { useState, useEffect } from "react";
import { Icons } from "@/components/Icons";

export default function ArtistFollowers() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/artist/dashboard/community");
        if (res.ok) {
          setData(await res.json());
        }
      } catch (error) {
        console.error("Error fetching community data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [loading]); // Refetch when loading state resets

  const handleSeedData = async () => {
    if (!confirm("Add mock community data?")) return;
    setLoading(true);
    try {
      const res = await fetch("/api/debug/seed-community", { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed");
      alert("Success! Data added. Page will reload.");
      window.location.reload();
    } catch (err: any) {
      alert("Error adding data: " + err.message);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div
        style={{
          padding: "2rem",
          textAlign: "center",
          color: "rgba(255,255,255,0.5)",
        }}
      >
        Loading community stats...
      </div>
    );
  }

  const stats = data?.stats || {
    totalFollowers: 0,
    avgRating: 0,
    profileViews: 0,
  };
  const followers = data?.followers || [];
  const reviews = data?.reviews || [];

  return (
    <div style={{ animation: "fadeIn 0.4s ease" }}>
      {/* Dev Tool: Mock Data */}
      <div style={{ textAlign: "right", marginBottom: "1rem" }}>
        <button
          onClick={handleSeedData}
          style={{
            fontSize: "0.75rem",
            background: "rgba(255,255,255,0.1)",
            border: "none",
            color: "rgba(255,255,255,0.5)",
            padding: "4px 8px",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          + Add Mock Data
        </button>
      </div>

      {/* Stats Row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "1.5rem",
          marginBottom: "2rem",
        }}
      >
        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            padding: "1.5rem",
            borderRadius: "12px",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <h3
            style={{
              margin: "0 0 0.5rem 0",
              fontSize: "0.9rem",
              color: "#a1a1aa",
            }}
          >
            Total Followers
          </h3>
          <p
            style={{
              margin: 0,
              fontSize: "2rem",
              fontWeight: 700,
              color: "#fff",
            }}
          >
            {stats.totalFollowers.toLocaleString()}
          </p>
        </div>
        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            padding: "1.5rem",
            borderRadius: "12px",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <h3
            style={{
              margin: "0 0 0.5rem 0",
              fontSize: "0.9rem",
              color: "#a1a1aa",
            }}
          >
            Average Rating
          </h3>
          <p
            style={{
              margin: 0,
              fontSize: "2rem",
              fontWeight: 700,
              color: "#ffb400",
            }}
          >
            {Number(stats.avgRating).toFixed(1)} ★
          </p>
        </div>
        <div
          style={{
            background: "rgba(255,255,255,0.03)",
            padding: "1.5rem",
            borderRadius: "12px",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <h3
            style={{
              margin: "0 0 0.5rem 0",
              fontSize: "0.9rem",
              color: "#a1a1aa",
            }}
          >
            Profile Views
          </h3>
          <p
            style={{
              margin: 0,
              fontSize: "2rem",
              fontWeight: 700,
              color: "#22c55e",
            }}
          >
            {stats.profileViews.toLocaleString()}
          </p>
        </div>
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}
      >
        {/* Followers List */}
        <section>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1rem",
            }}
          >
            <h3 style={{ color: "#fff", margin: 0 }}>Recent Followers</h3>
            <span
              style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)" }}
            >
              Last 5
            </span>
          </div>

          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {followers.length === 0 ? (
              <div
                style={{
                  padding: "1rem",
                  background: "rgba(255,255,255,0.02)",
                  borderRadius: "12px",
                  color: "rgba(255,255,255,0.5)",
                }}
              >
                No followers yet.
              </div>
            ) : (
              followers.map((follower: any) => (
                <div
                  key={follower.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1rem",
                    padding: "1rem",
                    background: "rgba(255,255,255,0.02)",
                    borderRadius: "12px",
                    border: "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  {follower.image ? (
                    <img
                      src={follower.image}
                      alt={follower.name}
                      style={{
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 40,
                        height: 40,
                        background: "#333",
                        borderRadius: "50%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "#fff",
                        fontWeight: 600,
                      }}
                    >
                      {follower.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div style={{ color: "#fff", fontWeight: 500 }}>
                      {follower.name}
                    </div>
                    <div
                      style={{
                        color: "rgba(255,255,255,0.5)",
                        fontSize: "0.8rem",
                      }}
                    >
                      Joined {new Date(follower.since).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Reviews List */}
        <section>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "1rem",
            }}
          >
            <h3 style={{ color: "#fff", margin: 0 }}>Latest Reviews</h3>
            <span
              style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.5)" }}
            >
              Last 5
            </span>
          </div>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {reviews.length === 0 ? (
              <div
                style={{
                  padding: "1rem",
                  background: "rgba(255,255,255,0.02)",
                  borderRadius: "12px",
                  color: "rgba(255,255,255,0.5)",
                }}
              >
                No reviews yet.
              </div>
            ) : (
              reviews.map((review: any) => (
                <div
                  key={review.id}
                  style={{
                    padding: "1.5rem",
                    background: "rgba(255,255,255,0.02)",
                    borderRadius: "12px",
                    border: "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: "0.5rem",
                    }}
                  >
                    <span style={{ color: "#fff", fontWeight: 600 }}>
                      {review.author}
                    </span>
                    <span style={{ color: "#ffb400", fontSize: "0.9rem" }}>
                      {"★".repeat(review.rating)}
                    </span>
                  </div>
                  {review.text && (
                    <p
                      style={{
                        margin: "0 0 0.5rem 0",
                        color: "rgba(255,255,255,0.8)",
                        fontSize: "0.9rem",
                        lineHeight: 1.5,
                      }}
                    >
                      &quot;{review.text}&quot;
                    </p>
                  )}
                  <span
                    style={{
                      color: "rgba(255,255,255,0.4)",
                      fontSize: "0.75rem",
                    }}
                  >
                    {new Date(review.date).toLocaleDateString()}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
