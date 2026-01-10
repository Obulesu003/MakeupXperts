"use client";

import { Icons } from "@/components/Icons";
import { motion, AnimatePresence } from "framer-motion";

interface ApplicationDetailModalProps {
  artist: any;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export default function ApplicationDetailModal({
  artist,
  isOpen,
  onClose,
  onApprove,
  onReject,
}: ApplicationDetailModalProps) {
  if (!isOpen || !artist) return null;

  // Parse social links if string
  const socialLinks =
    typeof artist.socialLinks === "string"
      ? JSON.parse(artist.socialLinks)
      : artist.socialLinks || {};

  // Helper to ensure absolute URL
  const ensureAbsoluteUrl = (url: string) => {
    if (!url) return "#";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return `https://${url}`;
  };

  return (
    <AnimatePresence>
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(0, 0, 0, 0.7)",
          backdropFilter: "blur(4px)",
          zIndex: 1000,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
        }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          style={{
            background: "var(--color-black-light)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: "16px",
            width: "100%",
            maxWidth: "600px",
            maxHeight: "90vh",
            overflowY: "auto",
            boxShadow: "0 20px 50px rgba(0,0,0,0.5)",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "24px",
              borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              background:
                "linear-gradient(to right, rgba(201, 169, 98, 0.05), transparent)",
            }}
          >
            <div style={{ display: "flex", gap: "16px" }}>
              <div
                style={{
                  width: "64px",
                  height: "64px",
                  borderRadius: "50%",
                  background: "var(--color-gold)",
                  color: "var(--color-black)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "24px",
                  fontWeight: "bold",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                }}
              >
                {artist.fullName?.charAt(0)}
              </div>
              <div>
                <h2
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: "bold",
                    color: "white",
                    marginBottom: "4px",
                  }}
                >
                  {artist.fullName}
                </h2>
                <div
                  style={{ display: "flex", gap: "8px", alignItems: "center" }}
                >
                  <span
                    style={{
                      padding: "2px 8px",
                      borderRadius: "4px",
                      background: "rgba(245, 158, 11, 0.1)",
                      color: "#f59e0b",
                      fontSize: "12px",
                      fontWeight: 600,
                      textTransform: "uppercase",
                    }}
                  >
                    {artist.status}
                  </span>
                  <span
                    style={{
                      color: "var(--color-white-muted)",
                      fontSize: "14px",
                    }}
                  >
                    {artist.city}, {artist.area}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--color-white-subtle)",
                cursor: "pointer",
              }}
            >
              <Icons.Close size={24} />
            </button>
          </div>

          {/* Body */}
          <div
            style={{
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              gap: "24px",
            }}
          >
            {/* Key Stats */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gap: "12px",
              }}
            >
              <div
                style={{
                  background: "rgba(255,255,255,0.03)",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--color-white-subtle)",
                    marginBottom: "4px",
                  }}
                >
                  Experience
                </div>
                <div style={{ color: "var(--color-gold)", fontWeight: "bold" }}>
                  {artist.experience} Years
                </div>
              </div>
              <div
                style={{
                  background: "rgba(255,255,255,0.03)",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--color-white-subtle)",
                    marginBottom: "4px",
                  }}
                >
                  Phone
                </div>
                <div style={{ color: "white", fontWeight: "500" }}>
                  {artist.phone}
                </div>
              </div>
              <div
                style={{
                  background: "rgba(255,255,255,0.03)",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--color-white-subtle)",
                    marginBottom: "4px",
                  }}
                >
                  Type
                </div>
                <div style={{ color: "white", fontWeight: "500" }}>
                  {artist.serviceType || "Freelancer"}
                </div>
              </div>
            </div>

            {/* Socials */}
            <div>
              <h3
                style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "var(--color-white-muted)",
                  marginBottom: "12px",
                  textTransform: "uppercase",
                }}
              >
                Social Profiles
              </h3>
              <div style={{ display: "flex", gap: "12px" }}>
                {socialLinks.instagram && (
                  <a
                    href={socialLinks.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "8px 16px",
                      background: "rgba(255,255,255,0.05)",
                      borderRadius: "8px",
                      color: "white",
                      textDecoration: "none",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    <Icons.Share size={16} /> Instagram
                  </a>
                )}
                {socialLinks.facebook && (
                  <a
                    href={socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "8px",
                      padding: "8px 16px",
                      background: "rgba(255,255,255,0.05)",
                      borderRadius: "8px",
                      color: "white",
                      textDecoration: "none",
                      border: "1px solid rgba(255,255,255,0.1)",
                    }}
                  >
                    <Icons.Facebook size={16} /> Facebook
                  </a>
                )}
                {!socialLinks.instagram && !socialLinks.facebook && (
                  <span
                    style={{
                      color: "var(--color-white-subtle)",
                      fontStyle: "italic",
                    }}
                  >
                    No social links provided
                  </span>
                )}
              </div>
            </div>

            {/* Pricing */}
            <div>
              <h3
                style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "var(--color-white-muted)",
                  marginBottom: "12px",
                  textTransform: "uppercase",
                }}
              >
                Pricing Packages
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px",
                    background: "rgba(255,255,255,0.02)",
                    borderRadius: "8px",
                  }}
                >
                  <span style={{ color: "var(--color-white-subtle)" }}>
                    Bridal HD
                  </span>
                  <span
                    style={{ color: "var(--color-gold)", fontWeight: "bold" }}
                  >
                    ₹{artist.bridalHD?.toLocaleString() || "N/A"}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px",
                    background: "rgba(255,255,255,0.02)",
                    borderRadius: "8px",
                  }}
                >
                  <span style={{ color: "var(--color-white-subtle)" }}>
                    Bridal Regular
                  </span>
                  <span
                    style={{ color: "var(--color-gold)", fontWeight: "bold" }}
                  >
                    ₹{artist.bridalPackage?.toLocaleString() || "N/A"}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px",
                    background: "rgba(255,255,255,0.02)",
                    borderRadius: "8px",
                  }}
                >
                  <span style={{ color: "var(--color-white-subtle)" }}>
                    Airbrush
                  </span>
                  <span
                    style={{ color: "var(--color-gold)", fontWeight: "bold" }}
                  >
                    ₹{artist.bridalAirbrush?.toLocaleString() || "N/A"}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "12px",
                    background: "rgba(255,255,255,0.02)",
                    borderRadius: "8px",
                  }}
                >
                  <span style={{ color: "var(--color-white-subtle)" }}>
                    Party Makeup
                  </span>
                  <span
                    style={{ color: "var(--color-gold)", fontWeight: "bold" }}
                  >
                    ₹{artist.partyPackage?.toLocaleString() || "N/A"}
                  </span>
                </div>
              </div>
            </div>

            {/* Custom Services Section */}
            {(artist.customServices || (artist.expertise && artist.expertise.includes("Other"))) && (
              <div>
                <h3
                  style={{
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "var(--color-white-muted)",
                    marginBottom: "12px",
                    textTransform: "uppercase",
                  }}
                >
                  Other / Custom Services
                </h3>
                <div
                  style={{
                     display: "flex",
                     flexWrap: "wrap",
                     gap: "10px"
                  }}
                >
                  {(() => {
                    let services = [];
                    try {
                        services = typeof artist.customServices === 'string' 
                            ? JSON.parse(artist.customServices) 
                            : artist.customServices || [];
                    } catch (e) { services = [] }

                    if (services.length === 0) {
                         return <div style={{ color: "var(--color-white-subtle)", fontSize: "14px" }}>No custom services listed.</div>;
                    }

                    return services.map((s: any, idx: number) => (
                      <div
                        key={idx}
                        style={{
                           padding: "8px 12px",
                           background: "rgba(255,255,255,0.05)",
                           borderRadius: "6px",
                           border: "1px solid rgba(255,255,255,0.1)",
                           display: "flex",
                           flexDirection: "column",
                           gap: "4px"
                        }}
                      >
                         <span style={{ fontWeight: 600, color: "white", fontSize: "14px" }}>{s.name}</span>
                         <span style={{ color: "var(--color-gold)", fontSize: "13px" }}>₹{s.price}</span>
                      </div>
                    ));
                  })()}
                </div>
              </div>
            )}

            {/* Bio */}
            <div>
              <h3
                style={{
                  fontSize: "14px",
                  fontWeight: "600",
                  color: "var(--color-white-muted)",
                  marginBottom: "12px",
                  textTransform: "uppercase",
                }}
              >
                About
              </h3>
              <p
                style={{
                  color: "var(--color-white)",
                  lineHeight: "1.6",
                  fontSize: "14px",
                  background: "rgba(255,255,255,0.02)",
                  padding: "16px",
                  borderRadius: "8px",
                }}
              >
                {artist.bio || "No biography provided."}
              </p>
            </div>

            {/* Portfolio Review */}
            {artist.portfolio && artist.portfolio.length > 0 && (
               <div>
                  <h3
                     style={{
                        fontSize: "14px",
                        fontWeight: "600",
                        color: "var(--color-white-muted)",
                        marginBottom: "12px",
                        textTransform: "uppercase",
                     }}
                  >
                     Service Portfolio
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                     {Object.entries(
                        artist.portfolio.reduce((acc: any, item: any) => {
                           if (!acc[item.category]) acc[item.category] = [];
                           acc[item.category].push(item);
                           return acc;
                        }, {})
                     ).map(([category, items]: [string, any]) => (
                        <div key={category} style={{ background: "rgba(255,255,255,0.02)", padding: "12px", borderRadius: "8px" }}>
                           <h4 style={{ fontSize: "13px", color: "var(--color-gold)", marginBottom: "8px" }}>{category}</h4>
                           <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))", gap: "8px" }}>
                              {items.map((item: any) => (
                                 <a 
                                    key={item.id} 
                                    href={item.url} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    style={{ display: "block", aspectRatio: "1", borderRadius: "4px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}
                                 >
                                    <img 
                                       src={item.url} 
                                       alt={category} 
                                       style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.2s" }} 
                                       onMouseOver={e => e.currentTarget.style.transform = "scale(1.1)"}
                                       onMouseOut={e => e.currentTarget.style.transform = "scale(1)"}
                                    />
                                 </a>
                              ))}
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            )}

            {/* Verification Documents */}
            <div
              style={{
                background: "rgba(34, 197, 94, 0.05)",
                padding: "20px",
                borderRadius: "12px",
                border: "1px solid rgba(34, 197, 94, 0.1)",
              }}
            >
              <h3
                style={{
                  fontSize: "14px",
                  fontWeight: "bold",
                  color: "#22c55e",
                  marginBottom: "16px",
                  textTransform: "uppercase",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <Icons.Shield size={16} /> Due Diligence & Verification
              </h3>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "16px",
                  marginBottom: "20px",
                }}
              >
                <div>
                  <span
                    style={{
                      display: "block",
                      fontSize: "12px",
                      color: "var(--color-white-subtle)",
                      marginBottom: "4px",
                    }}
                  >
                    Govt ID Number (Aadhaar/PAN)
                  </span>
                  <span
                    style={{
                      color: "white",
                      fontWeight: "600",
                      letterSpacing: "0.5px",
                    }}
                  >
                    {artist.aadhaarNumber || artist.panNumber || "Not Provided"}
                  </span>
                </div>
                <div>
                  <span
                    style={{
                      display: "block",
                      fontSize: "12px",
                      color: "var(--color-white-subtle)",
                      marginBottom: "4px",
                    }}
                  >
                    Background Checked
                  </span>
                  <span
                    style={{
                      padding: "4px 8px",
                      borderRadius: "4px",
                      background: artist.isBackgroundChecked
                        ? "rgba(34, 197, 94, 0.2)"
                        : "rgba(239, 68, 68, 0.2)",
                      color: artist.isBackgroundChecked ? "#22c55e" : "#ef4444",
                      fontSize: "12px",
                      fontWeight: "bold",
                    }}
                  >
                    {artist.isBackgroundChecked ? "VERIFIED" : "PENDING"}
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", gap: "12px" }}>
                <a
                  href={ensureAbsoluteUrl(artist.aadhaarFrontUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => !artist.aadhaarFrontUrl && e.preventDefault()}
                  style={{
                    flex: 1,
                    padding: "10px",
                    background: "rgba(0,0,0,0.3)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: artist.aadhaarFrontUrl
                      ? "var(--color-gold)"
                      : "var(--color-white-muted)",
                    textDecoration: "none",
                    textAlign: "center",
                    fontSize: "13px",
                    fontWeight: 500,
                    cursor: artist.aadhaarFrontUrl ? "pointer" : "not-allowed",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  <Icons.File size={16} /> Aadhaar Front
                </a>
                <a
                  href={ensureAbsoluteUrl(artist.aadhaarBackUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => !artist.aadhaarBackUrl && e.preventDefault()}
                  style={{
                    flex: 1,
                    padding: "10px",
                    background: "rgba(0,0,0,0.3)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: artist.aadhaarBackUrl
                      ? "var(--color-gold)"
                      : "var(--color-white-muted)",
                    textDecoration: "none",
                    textAlign: "center",
                    fontSize: "13px",
                    fontWeight: 500,
                    cursor: artist.aadhaarBackUrl ? "pointer" : "not-allowed",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  <Icons.File size={16} /> Aadhaar Back
                </a>
                <a
                  href={ensureAbsoluteUrl(artist.panCardUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => !artist.panCardUrl && e.preventDefault()}
                  style={{
                    flex: 1,
                    padding: "10px",
                    background: "rgba(0,0,0,0.3)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: artist.panCardUrl
                      ? "var(--color-gold)"
                      : "var(--color-white-muted)",
                    textDecoration: "none",
                    textAlign: "center",
                    fontSize: "13px",
                    fontWeight: 500,
                    cursor: artist.panCardUrl ? "pointer" : "not-allowed",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  <Icons.File size={16} /> PAN Card
                </a>
                <a
                  href={ensureAbsoluteUrl(artist.certificationUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) =>
                    !artist.certificationUrl && e.preventDefault()
                  }
                  style={{
                    flex: 1,
                    padding: "10px",
                    background: "rgba(0,0,0,0.3)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: "8px",
                    color: artist.certificationUrl
                      ? "var(--color-gold)"
                      : "var(--color-white-muted)",
                    textDecoration: "none",
                    textAlign: "center",
                    fontSize: "13px",
                    fontWeight: 500,
                    cursor: artist.certificationUrl ? "pointer" : "not-allowed",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "8px",
                  }}
                >
                  <Icons.File size={16} /> View Certificates
                </a>
              </div>

              {/* Video Introduction */}
              {artist.videoIntroUrl && (
                <div style={{ marginTop: "20px" }}>
                  <span
                    style={{
                      display: "block",
                      fontSize: "12px",
                      color: "var(--color-white-subtle)",
                      marginBottom: "8px",
                    }}
                  >
                    Video Introduction
                  </span>
                  <video
                    src={ensureAbsoluteUrl(artist.videoIntroUrl)}
                    controls
                    preload="metadata"
                    style={{
                      width: "100%",
                      borderRadius: "8px",
                      border: "1px solid rgba(255,255,255,0.1)",
                      background: "rgba(0,0,0,0.3)",
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div
            style={{
              padding: "24px",
              borderTop: "1px solid rgba(255, 255, 255, 0.1)",
              display: "flex",
              justifyContent: "flex-end",
              gap: "12px",
              background: "rgba(0,0,0,0.2)",
            }}
          >
            <button
              onClick={() => onReject(artist.userId)}
              style={{
                padding: "10px 20px",
                borderRadius: "8px",
                border: "1px solid #ef4444",
                background: "transparent",
                color: "#ef4444",
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s",
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.background = "rgba(239, 68, 68, 0.1)")
              }
              onMouseOut={(e) =>
                (e.currentTarget.style.background = "transparent")
              }
            >
              Reject Application
            </button>
            <button
              onClick={() => onApprove(artist.userId)}
              style={{
                padding: "10px 24px",
                borderRadius: "8px",
                border: "none",
                background: "#22c55e",
                color: "white",
                fontWeight: 600,
                cursor: "pointer",
                boxShadow: "0 4px 12px rgba(34, 197, 94, 0.3)",
                transition: "all 0.2s",
              }}
              onMouseOver={(e) =>
                (e.currentTarget.style.transform = "translateY(-1px)")
              }
              onMouseOut={(e) =>
                (e.currentTarget.style.transform = "translateY(0)")
              }
            >
              Approve Artist
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
