"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import styles from "./page.module.css";
import { Icons } from "@/components/Icons";
import SkeletonCard from "@/components/SkeletonCard";
import FollowButton from "@/components/FollowButton";
import ArtistFeed from "@/components/ArtistFeed";
import PortfolioGallery from "@/components/PortfolioGallery";
import PortfolioManager from "@/components/PortfolioManager";
import ArtistSettings from "@/components/dashboard/ArtistSettings";
import { formatExpertise } from "@/lib/formatters";
import AvailabilityManager from "@/components/dashboard/AvailabilityManager";
import ArtistEarnings from "@/components/dashboard/ArtistEarnings";
import ArtistAnalytics from "@/components/dashboard/ArtistAnalytics";

export default function ArtistProfileClient({ id }: { id: string }) {
  const { data: session } = useSession();
  const [artist, setArtist] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [activeManagementTab, setActiveManagementTab] = useState("Profile");

  // HOOKS MUST BE DECLARED BEFORE CONDITIONAL RETURNS
  const social = useMemo(() => artist?.socialLinks || {}, [artist?.socialLinks]);
  const portfolio = useMemo(() => artist?.portfolio || [], [artist?.portfolio]);

  // Group portfolio by category for easy lookup
  const portfolioByType = useMemo(() => {
    return portfolio.reduce((acc: any, item: any) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    }, {});
  }, [portfolio]);

  useEffect(() => {
    fetchArtist();
  }, [id]);

  const fetchArtist = async () => {
    try {
      const res = await fetch(`/api/artists/public/${id}`);
      if (res.ok) {
        const data = await res.json();

        // Parse JSON fields (Defensive parsing)
        if (typeof data.customServices === "string") {
          try {
            data.customServices = JSON.parse(data.customServices);
          } catch (e) {
            data.customServices = [];
          }
        }

        if (typeof data.socialLinks === "string") {
          try {
            data.socialLinks = JSON.parse(data.socialLinks);
          } catch (e) {
            data.socialLinks = {};
          }
        }

        setArtist(data);
      }
    } catch (error) {
      console.error("Error fetching artist:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderServiceThumbnails = (serviceName: string) => {
    const items = portfolioByType[serviceName] || [];
    if (items.length === 0) return null;
    
    return (
      <div style={{ display: "flex", gap: "8px", marginTop: "10px", overflowX: "auto", paddingBottom: "8px", maxWidth: "100%" }}>
        {items.slice(0,5).map((item: any) => (
          <div key={item.id} style={{ flexShrink: 0, width: "60px", height: "60px", borderRadius: "8px", overflow: "hidden", border: "1px solid rgba(255,255,255,0.1)" }}>
             <Image src={item.url} alt={serviceName} width={60} height={60} style={{ objectFit: "cover", width: "100%", height: "100%" }} />
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div style={{ padding: "2rem" }}>
            <SkeletonCard />
            <div style={{ marginTop: "2rem" }}>
              <SkeletonCard />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!artist) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <h1>Artist not found</h1>
          <Link href="/artists">Back to Artists</Link>
        </div>
      </div>
    );
  }

  // If editing, show management interface
  if (isEditing) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "2rem",
            }}
          >
            <h1 className={styles.name}>Manage Profile</h1>
            <button
              onClick={() => setIsEditing(false)}
              style={{
                padding: "0.5rem 1rem",
                background: "rgba(255,255,255,0.1)",
                border: "none",
                borderRadius: "6px",
                color: "#fff",
                cursor: "pointer",
              }}
            >
              Exit Management
            </button>
          </div>

          <div
            className={styles.tabs}
            style={{
              marginBottom: "2rem",
              display: "flex",
              gap: "1rem",
              borderBottom: "1px solid rgba(255,255,255,0.1)",
              paddingBottom: "1rem",
            }}
          >
            {[
              "Profile",
              "Availability",
              "Portfolio",
              "Earnings",
              "Analytics",
            ].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveManagementTab(tab)}
                style={{
                  background: "none",
                  border: "none",
                  color: activeManagementTab === tab ? "#d4af37" : "#fff",
                  fontWeight: activeManagementTab === tab ? "bold" : "normal",
                  cursor: "pointer",
                  fontSize: "1.1rem",
                  padding: "0.5rem",
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeManagementTab === "Profile" && (
            <ArtistSettings
              onSuccess={() => {
                fetchArtist(); // Refresh data without exiting
              }}
            />
          )}
          {activeManagementTab === "Availability" && <AvailabilityManager />}
          {activeManagementTab === "Portfolio" && (
            <div className={styles.managementSection}>
              <h3 style={{ marginBottom: "1rem" }}>Manage Portfolio</h3>
              <PortfolioManager
                artistId={artist.id}
                onItemAdded={fetchArtist}
                services={[
                  ...(typeof artist.expertise === 'string' ? artist.expertise.split(", ") : []),
                  ...(artist.customServices || []).map((s: any) => s.name)
                ]}
              />
              <div style={{ marginTop: "2rem" }}>
                <h4>Current Portfolio</h4>
                <PortfolioGallery portfolio={artist.portfolio} />
              </div>
            </div>
          )}
          {activeManagementTab === "Earnings" && <ArtistEarnings />}
          {activeManagementTab === "Analytics" && <ArtistAnalytics />}
        </div>
      </div>
    );
  }

  // Determine if any bridal services are active
  const hasBridalServices = artist.bridalPackage > 0 || artist.bridalHD > 0 || artist.bridalAirbrush > 0;
  // Determine if any party services are active
  const hasPartyServices = artist.partyPackage > 0 || artist.guestMakeup > 0;

  return (
    <div className={styles.page}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.container}>
          <div className={styles.heroGrid}>
            <div className={styles.profileImage}>
              {artist.profilePicture ? (
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: "100%",
                  }}
                >
                  <Image
                    src={artist.profilePicture}
                    alt={artist.fullName}
                    className={styles.avatarImg}
                    fill
                    sizes="(max-width: 768px) 100vw, 300px"
                    priority
                  />
                </div>
              ) : (
                <div className={styles.placeholder}>
                  {artist.fullName.charAt(0)}
                </div>
              )}
            </div>
            <div className={styles.profileInfo}>
              <span className={styles.label}>Makeup Artist</span>
              <h1 className={styles.name}>{artist.fullName}</h1>
              <div className={styles.rating}>
                <span className={styles.stars}>
                  ★ {artist.avgRating ? artist.avgRating.toFixed(1) : "0.0"}
                </span>
                <span className={styles.reviews}>
                  ({artist.reviewCount || 0} reviews)
                </span>
              </div>
              <div className={styles.meta}>
                <span>📍 {artist.city}{artist.area ? `, ${artist.area}` : ""}</span>
                <span>✓ {artist.experience}+ years experience</span>
                {artist.certifiedBy && <span>🎓 {artist.certifiedBy}</span>}
              </div>
              <div className={styles.expertise}>
                {artist.expertise && typeof artist.expertise === 'string' && artist.expertise.split(", ").filter(Boolean).map((exp: string) => (
                  <span key={exp} className={styles.tag}>
                    {formatExpertise(exp)}
                  </span>
                ))}
                {/* Custom Services as additional tags */}
                {artist.customServices && artist.customServices.map((service: any) => (
                  <span key={service.name} className={styles.tag}>
                    {service.name}
                  </span>
                ))}
              </div>
              <div className={styles.trustBadges}>
                <span className={styles.trustBadge}>
                  <Icons.CheckCircle size={16} />
                  Verified Professional
                </span>
              </div>
              <div className={styles.actions}>
                {session?.user?.id && session.user.id === artist.userId ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className={styles.btnPrimary}
                  >
                    <Icons.Settings size={16} /> Manage Profile
                  </button>
                ) : (
                  <Link
                    href={`/book?artistId=${artist.id}`}
                    className={styles.btnPrimary}
                  >
                    Book Now
                  </Link>
                )}
                <FollowButton artistId={artist.id} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className={styles.main}>
        <div className={styles.container}>
          <div className={styles.mainGrid}>
            {/* Left Column */}
            <div className={styles.content}>
              {/* Updates / Feed */}
              <div className={styles.section}>
                <ArtistFeed artistId={artist.id} artistUserId={artist.userId} />
              </div>

              {/* About */}
              <div className={styles.section}>
                <h2>About</h2>
                <p>{artist.bio || "No bio available."}</p>
                {artist.brandsUsed && (
                  <div className={styles.brands}>
                    <strong>Products Used:</strong> {artist.brandsUsed}
                  </div>
                )}
                <div className={styles.badges}>
                  {artist.offersCourses && (
                    <span className={styles.badge}>✓ Offers Courses</span>
                  )}
                  {artist.ownsSalon && (
                    <span className={styles.badge}>✓ Owns Salon</span>
                  )}
                </div>

                {/* Video Introduction */}
                {artist.videoIntroUrl && (
                  <div style={{ marginTop: "2rem" }}>
                    <h3 style={{ marginBottom: "1rem", fontSize: "1.2rem", color: "#d4af37" }}>Video Introduction</h3>
                    <div style={{ 
                      borderRadius: "12px", 
                      overflow: "hidden", 
                      background: "#000",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
                      aspectRatio: "16/9",
                      width: "100%",
                      maxWidth: "800px"
                    }}>
                      <video 
                        src={artist.videoIntroUrl} 
                        controls 
                        preload="metadata"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Portfolio */}
              {artist.portfolio?.length > 0 && (
                <div className={styles.section}>
                  <h2>Portfolio</h2>
                  <PortfolioGallery portfolio={artist.portfolio} />
                </div>
              )}

              {/* Reviews */}
              <div className={styles.section}>
                <h2>Reviews</h2>
                {(!artist.reviews || artist.reviews.length === 0) ? (
                  <p>No reviews yet.</p>
                ) : (
                  <div className={styles.reviewsList}>
                    {artist.reviews.map((review: any) => (
                      <div key={review.id} className={styles.review}>
                        <div className={styles.reviewHeader}>
                          <div className={styles.reviewerInfo}>
                            <span className={styles.reviewerName}>
                              {review.customer?.name || "Anonymous"}
                            </span>
                            <span className={styles.reviewDate}>
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className={styles.reviewRating}>
                            {"★".repeat(review.rating)}
                            {"☆".repeat(5 - review.rating)}
                          </div>
                        </div>
                        <p className={styles.reviewText}>{review.comment}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column - Pricing */}
            <div className={styles.sidebar}>
              <div className={styles.pricingCard}>
                <h3>Service Pricing</h3>

                {/* Bridal Services */}
                {hasBridalServices && (
                  <div className={styles.priceCategory}>
                    <h4>Bridal Services</h4>
                    {artist.bridalPackage > 0 && (
                      <div className={styles.priceRow} style={{ flexDirection: "column", alignItems: "flex-start" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                            <span>Bridal Makeup Package</span>
                            <strong>₹{artist.bridalPackage.toLocaleString()}</strong>
                        </div>
                        {renderServiceThumbnails("Bridal Makeup")}
                      </div>
                    )}
                    {artist.bridalHD > 0 && (
                      <div className={styles.priceRow} style={{ flexDirection: "column", alignItems: "flex-start" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                            <span>Bridal HD Makeup</span>
                            <strong>₹{artist.bridalHD.toLocaleString()}</strong>
                        </div>
                        {renderServiceThumbnails("HD Makeup")}
                      </div>
                    )}
                    {artist.bridalAirbrush > 0 && (
                      <div className={styles.priceRow} style={{ flexDirection: "column", alignItems: "flex-start" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                            <span>Bridal Airbrush Makeup</span>
                            <strong>₹{artist.bridalAirbrush.toLocaleString()}</strong>
                        </div>
                        {renderServiceThumbnails("Airbrush Makeup")}
                      </div>
                    )}
                  </div>
                )}

                {/* Party & Other */}
                {hasPartyServices && (
                  <div className={styles.priceCategory}>
                    <h4>Party & Other</h4>
                    {artist.partyPackage > 0 && (
                      <div className={styles.priceRow} style={{ flexDirection: "column", alignItems: "flex-start" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                            <span>Party Makeup</span>
                            <strong>₹{artist.partyPackage.toLocaleString()}</strong>
                        </div>
                        {renderServiceThumbnails("Party Makeup")}
                      </div>
                    )}
                    {artist.guestMakeup > 0 && (
                      <div className={styles.priceRow} style={{ flexDirection: "column", alignItems: "flex-start" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                            <span>Guest Makeup</span>
                            <strong>₹{artist.guestMakeup.toLocaleString()}</strong>
                        </div>
                        {renderServiceThumbnails("Guest Makeup")}
                      </div>
                    )}
                  </div>
                )}

                {/* Custom Services */}
                {artist.customServices && artist.customServices.length > 0 && (
                  <div
                    className={styles.priceCategory}
                    style={{
                      borderTop: hasBridalServices || hasPartyServices ? "1px solid rgba(255,255,255,0.1)" : "none",
                      paddingTop: "1rem",
                      marginTop: "1rem",
                    }}
                  >
                     {/* Filter to show only if price > 0, though likely custom services typically have price */}
                     {artist.customServices.map((service: any, idx: number) => (
                       (service.price > 0) && (
                        <div key={idx} className={styles.priceRow} style={{ flexDirection: "column", alignItems: "flex-start" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                              <span>
                              {service.name}
                              {service.description && (
                                  <small
                                  style={{
                                      display: "block",
                                      fontSize: "0.7em",
                                      color: "rgba(255,255,255,0.5)",
                                  }}
                                  >
                                  {service.description}
                                  </small>
                              )}
                              </span>
                              <strong>₹{service.price.toLocaleString()}</strong>
                          </div>
                          {renderServiceThumbnails(service.name)}
                        </div>
                       )
                    ))}
                  </div>
                )}
                
                {/* Fallback if no services are priced */}
                {!hasBridalServices && !hasPartyServices && (!artist.customServices || artist.customServices.length === 0) && (
                  <div style={{ padding: "2rem", textAlign: "center", color: "#666" }}>
                    <p>Contact for pricing</p>
                  </div>
                )}
              </div>

              {/* Social Links */}
              {artist.socialLinks && (
                <div className={styles.socialCard}>
                  <h3>Follow</h3>
                  <div className={styles.socialLinks}>
                    {social.instagram && (
                      <a
                        href={social.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.socialLink}
                      >
                        Instagram
                      </a>
                    )}
                    {social.facebook && (
                      <a
                        href={social.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.socialLink}
                      >
                        Facebook
                      </a>
                    )}
                    {social.youtube && (
                      <a
                        href={social.youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.socialLink}
                      >
                        YouTube
                      </a>
                    )}
                    {social.website && (
                      <a
                        href={social.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.socialLink}
                      >
                        Website
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Back Link */}
      <div className={styles.backSection}>
        <Link href="/artists" className={styles.backLink}>
          ← Back to All Artists
        </Link>
      </div>
    </div>
  );
}
