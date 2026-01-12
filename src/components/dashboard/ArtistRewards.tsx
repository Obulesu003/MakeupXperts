"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Icons } from "@/components/Icons";

interface ArtistRewardsProps {
  initialData?: any;
}

export default function ArtistRewards({ initialData }: ArtistRewardsProps) {
  const { data: session } = useSession();
  const [data, setData] = useState<any>(initialData || null);
  const [loading, setLoading] = useState(!initialData);

  useEffect(() => {
    if (!initialData) {
      const fetchData = async () => {
        try {
          const res = await fetch("/api/artist/dashboard/rewards");
          if (res.ok) {
            setData(await res.json());
          }
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [initialData]);

  const handleSeedData = async () => {
    if (!confirm("Add mock rewards data?")) return;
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

  if (loading)
    return (
      <div style={{ padding: "2rem", textAlign: "center", color: "white" }}>
        Loading rewards...
      </div>
    );

  const points = data?.points || 0;
  const tier = data?.tier || "BRONZE";
  const achievements = data?.achievements || [];
  const rewards = data?.rewards || [];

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

      {/* Points Banner */}
      <div
        style={{
          background: "linear-gradient(135deg, #d4af37 0%, #b8860b 100%)",
          borderRadius: "16px",
          padding: "2rem",
          color: "black",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "2rem",
          boxShadow: "0 10px 30px rgba(212, 175, 55, 0.2)",
        }}
      >
        <div>
          <h2 style={{ fontSize: "2rem", fontWeight: 800, margin: 0 }}>
            {points.toLocaleString()}
          </h2>
          <p
            style={{
              margin: 0,
              opacity: 0.8,
              fontSize: "0.9rem",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Available Points
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1.2rem" }}>
            {session?.user?.name || "Artist"}
          </h3>
          <span
            style={{
              background: "rgba(0,0,0,0.2)",
              padding: "4px 12px",
              borderRadius: "20px",
              fontSize: "0.8rem",
              fontWeight: 600,
            }}
          >
            {tier} Tier
          </span>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
          gap: "2rem",
        }}
      >
        {/* Achievements Section */}
        <section
          style={{
            background: "rgba(255, 255, 255, 0.03)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "16px",
            padding: "1.5rem",
          }}
        >
          <h3
            style={{
              margin: "0 0 1.5rem 0",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <Icons.Star size={20} style={{ color: "#d4af37" }} /> Achievements
          </h3>
          <div
            style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
          >
            {achievements.length === 0 ? (
              <p style={{ color: "rgba(255,255,255,0.5)" }}>
                No achievements updates yet.
              </p>
            ) : (
              achievements.map((ach: any) => (
                <div
                  key={ach.id}
                  style={{
                    display: "flex",
                    gap: "1rem",
                    padding: "1rem",
                    background: "rgba(255,255,255,0.02)",
                    borderRadius: "12px",
                    border: ach.completed
                      ? "1px solid rgba(34, 197, 94, 0.3)"
                      : "1px solid rgba(255,255,255,0.05)",
                  }}
                >
                  <div
                    style={{
                      fontSize: "2rem",
                      filter: ach.completed ? "none" : "grayscale(1)",
                    }}
                  >
                    {ach.icon}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "0.25rem",
                      }}
                    >
                      <h4
                        style={{
                          margin: 0,
                          color: "#fff",
                          fontSize: "0.95rem",
                        }}
                      >
                        {ach.name}
                      </h4>
                      {ach.completed && (
                        <span
                          style={{
                            color: "#22c55e",
                            fontSize: "0.8rem",
                            fontWeight: 600,
                          }}
                        >
                          Completed
                        </span>
                      )}
                    </div>
                    <p
                      style={{
                        margin: 0,
                        color: "rgba(255,255,255,0.6)",
                        fontSize: "0.8rem",
                      }}
                    >
                      {ach.description}
                    </p>

                    {/* Progress Bar */}
                    {!ach.completed && (
                      <div
                        style={{
                          height: "4px",
                          background: "rgba(255,255,255,0.1)",
                          borderRadius: "2px",
                          marginTop: "0.75rem",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            height: "100%",
                            width: `${ach.progress}%`,
                            background: "#d4af37",
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Marketplace Section */}
        <section
          style={{
            background: "rgba(255, 255, 255, 0.03)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: "16px",
            padding: "1.5rem",
          }}
        >
          <h3
            style={{
              margin: "0 0 1.5rem 0",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <Icons.Wallet size={20} style={{ color: "#d4af37" }} /> Rewards
            Marketplace
          </h3>
          <div
            style={{ display: "grid", gridTemplateColumns: "1fr", gap: "1rem" }}
          >
            {rewards.length === 0 ? (
              <p style={{ color: "rgba(255,255,255,0.5)" }}>
                No rewards available yet.
              </p>
            ) : (
              rewards.map((reward: any) => (
                <div
                  key={reward.id}
                  style={{
                    padding: "1.25rem",
                    background: "rgba(255,255,255,0.02)",
                    borderRadius: "12px",
                    border: "1px solid rgba(255,255,255,0.05)",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <h4 style={{ margin: "0 0 0.25rem 0", color: "#fff" }}>
                      {reward.name}
                    </h4>
                    <p
                      style={{
                        margin: 0,
                        color: "rgba(255,255,255,0.5)",
                        fontSize: "0.8rem",
                      }}
                    >
                      {reward.description}
                    </p>
                  </div>
                  <button
                    disabled={points < reward.cost}
                    style={{
                      background:
                        points >= reward.cost
                          ? "rgba(212, 175, 55, 0.1)"
                          : "rgba(255,255,255,0.05)",
                      color:
                        points >= reward.cost
                          ? "#d4af37"
                          : "rgba(255,255,255,0.2)",
                      border:
                        "1px solid " +
                        (points >= reward.cost
                          ? "rgba(212, 175, 55, 0.3)"
                          : "transparent"),
                      padding: "0.5rem 1rem",
                      borderRadius: "6px",
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      cursor: points >= reward.cost ? "pointer" : "not-allowed",
                      minWidth: "100px",
                    }}
                    onClick={() => alert("Redemption feature coming soon!")}
                  >
                    {points >= reward.cost
                      ? `${reward.cost} pts`
                      : `Need ${reward.cost}`}
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
