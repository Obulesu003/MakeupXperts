"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import styles from "@/app/(main)/admin/artists/page.module.css";
import { Icons } from "@/components/Icons";
import Toast from "@/components/Toast";
import ApplicationDetailModal from "@/components/admin/ApplicationDetailModal";

type Artist = {
  id: string;
  fullName: string;
  city: string;
  phone: string;
  status: string;
  featured: boolean;
  experience: number;
  createdAt: string;
  user: { email: string };
  _count: { bookings: number; reviews: number };

  // Full details for Modal
  area?: string;
  serviceType?: string;
  bio?: string;
  bridalHD?: number;
  bridalPackage?: number;
  bridalAirbrush?: number;
  partyPackage?: number;
  aadhaarNumber?: string;
  panNumber?: string;
  idProofUrl?: string; // fallback
  aadhaarFrontUrl?: string;
  aadhaarBackUrl?: string;
  panCardUrl?: string;
  certificationUrl?: string;
  videoIntroUrl?: string;
  isBackgroundChecked?: boolean;
  socialLinks?: string;
};

export default function ArtistsClient() {
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [search, setSearch] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);

  const fetchArtists = useCallback(async () => {
    setLoading(true);
    try {
      let url = "/api/admin/artists";
      const params = new URLSearchParams();
      if (filter) params.append("status", filter);
      if (search) params.append("search", search);
      if (params.toString()) url += `?${params}`;

      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        // API returns { data: [...], pagination: {...} }
        setArtists(json.data || json);
      }
    } catch (e) {
      console.error(e);
      setToastMsg("Failed to load artists");
      setShowToast(true);
    } finally {
      setLoading(false);
    }
  }, [filter, search]);

  useEffect(() => {
    fetchArtists();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleAction = async (
    id: string,
    action: "approve" | "suspend" | "feature" | "unfeature" | "delete",
  ) => {
    try {
      const body: any = { id };
      let method = "PATCH";
      let url = "/api/admin/artists";

      switch (action) {
        case "approve":
          body.status = "APPROVED";
          break;
        case "suspend":
          body.status = "SUSPENDED";
          break;
        case "feature":
          body.featured = true;
          break;
        case "unfeature":
          body.featured = false;
          break;
        case "delete":
          if (
            !confirm("Permanently delete this artist? This cannot be undone.")
          )
            return;
          method = "DELETE";
          url = `/api/admin/artists?id=${id}`;
          break;
      }

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: method === "DELETE" ? undefined : JSON.stringify(body),
      });

      if (res.ok) {
        setToastMsg(`Action successfully completed`);
        setShowToast(true);
        fetchArtists();
        if (selectedArtist?.id === id) setSelectedArtist(null);
      }
    } catch (e) {
      console.error(e);
      setToastMsg("Action failed");
      setShowToast(true);
    }
  };

  const statusColors: Record<string, string> = {
    PENDING: "#f59e0b",
    APPROVED: "#22c55e",
    SUSPENDED: "#ef4444",
  };

  return (
    <div className={styles.container}>
      {/* Detail Modal */}
      <ApplicationDetailModal
        artist={selectedArtist}
        isOpen={!!selectedArtist}
        onClose={() => setSelectedArtist(null)}
        onApprove={(id) => handleAction(id, "approve")}
        onReject={(id) => handleAction(id, "delete")} // Rejecting in this view acts as delete/cleanup
      />

      <div className={styles.header}>
        <div>
          <h1>Artist Management</h1>
          <p>View, approve, verify and manage all artists</p>
        </div>
        <Link href="/admin" className={styles.backBtn}>
          ← Back to Admin
        </Link>
      </div>

      <div className={styles.filters}>
        <div className={styles.searchBox}>
          <input
            type="text"
            placeholder="Search by name, city, phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchArtists()}
          />
          <button onClick={fetchArtists}>Search</button>
        </div>
        <div className={styles.tabs}>
          <button
            className={filter === "" ? styles.active : ""}
            onClick={() => setFilter("")}
          >
            All
          </button>
          <button
            className={filter === "PENDING" ? styles.active : ""}
            onClick={() => setFilter("PENDING")}
          >
            Pending
          </button>
          <button
            className={filter === "APPROVED" ? styles.active : ""}
            onClick={() => setFilter("APPROVED")}
          >
            Approved
          </button>
          <button
            className={filter === "SUSPENDED" ? styles.active : ""}
            onClick={() => setFilter("SUSPENDED")}
          >
            Suspended
          </button>
        </div>
      </div>

      {loading ? (
        <div className={styles.loading}>Loading artists...</div>
      ) : artists.length === 0 ? (
        <div className={styles.empty}>
          <Icons.People
            size={48}
            style={{ opacity: 0.2, marginBottom: "1rem" }}
          />
          <p>No artists found matching your filters.</p>
        </div>
      ) : (
        <div className={styles.tableContainer}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Artist Details</th>
                <th>Contact Info</th>
                <th>Status</th>
                <th>Performance</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {artists.map((artist) => (
                <tr key={artist.id}>
                  <td>
                    <div className={styles.artistInfo}>
                      <strong>{artist.fullName}</strong>
                      <span>
                        {artist.city} • {artist.experience} yrs exp
                      </span>
                      {artist.featured && (
                        <span
                          className={styles.featuredBadge}
                          style={{ width: "fit-content", marginTop: "4px" }}
                        >
                          ⭐ Featured
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div className={styles.contact}>
                      <span>{artist.user?.email || "No email"}</span>
                      <span>{artist.phone}</span>
                    </div>
                  </td>
                  <td>
                    <span
                      className={styles.badge}
                      style={{
                        background: statusColors[artist.status] || "#6b7280",
                      }}
                    >
                      {artist.status}
                    </span>
                  </td>
                  <td>
                    <div className={styles.contact}>
                      <span>{artist._count?.bookings || 0} Bookings</span>
                      <span>{artist._count?.reviews || 0} Reviews</span>
                    </div>
                  </td>
                  <td>
                    <div
                      className={styles.actions}
                      style={{ justifyContent: "flex-end" }}
                    >
                      <button
                        className={styles.viewBtn}
                        onClick={() => setSelectedArtist(artist)}
                        title="View Full Details"
                      >
                        <Icons.Eye size={14} /> View
                      </button>

                      <Link
                        href={`/admin/artists/${artist.id}`}
                        className={styles.viewBtn}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          textDecoration: "none",
                        }}
                        title="Open 360 Dashboard"
                      >
                        <Icons.Dashboard size={14} /> Analytics
                      </Link>

                      {artist.status === "PENDING" && (
                        <button
                          className={styles.approveBtn}
                          onClick={() => handleAction(artist.id, "approve")}
                        >
                          <Icons.Check size={14} /> Approve
                        </button>
                      )}

                      {artist.status === "APPROVED" && (
                        <button
                          className={styles.suspendBtn}
                          onClick={() => handleAction(artist.id, "suspend")}
                        >
                          <Icons.Close size={14} /> Suspend
                        </button>
                      )}

                      {artist.status === "SUSPENDED" && (
                        <button
                          className={styles.approveBtn}
                          onClick={() => handleAction(artist.id, "approve")}
                        >
                          <Icons.Check size={14} /> Reactivate
                        </button>
                      )}

                      {artist.status === "APPROVED" &&
                        (artist.featured ? (
                          <button
                            className={styles.unfeatureBtn}
                            onClick={() => handleAction(artist.id, "unfeature")}
                          >
                            Unfeature
                          </button>
                        ) : (
                          <button
                            className={styles.featureBtn}
                            onClick={() => handleAction(artist.id, "feature")}
                          >
                            Feature
                          </button>
                        ))}

                      <button
                        className={styles.deleteBtn}
                        onClick={() => handleAction(artist.id, "delete")}
                        title="Permanently Delete"
                      >
                        <Icons.Delete size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showToast && (
        <Toast message={toastMsg} onClose={() => setShowToast(false)} />
      )}
    </div>
  );
}
