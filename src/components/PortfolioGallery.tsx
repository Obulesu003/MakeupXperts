"use client";

import { useState } from "react";
import Image from "next/image";

interface PortfolioItem {
  id: string;
  url: string;
  type: "IMAGE" | "VIDEO";
  category: string;
  title?: string;
  caption?: string;
}

interface PortfolioGalleryProps {
  portfolio: PortfolioItem[];
}

export default function PortfolioGallery({ portfolio }: PortfolioGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<PortfolioItem | null>(
    null,
  );
  const [filter, setFilter] = useState("ALL");

  if (!portfolio || portfolio.length === 0) return null;

  // Extract unique categories
  const categories = [
    "ALL",
    ...Array.from(new Set(portfolio.map((item) => item.category))),
  ];

  const filteredItems =
    filter === "ALL"
      ? portfolio
      : portfolio.filter((item) => item.category === filter);

  const openLightbox = (item: PortfolioItem) => setSelectedImage(item);
  const closeLightbox = () => setSelectedImage(null);

  const navigateLightbox = (
    direction: "next" | "prev",
    e: React.MouseEvent,
  ) => {
    e.stopPropagation();
    if (!selectedImage) return;
    const currentIndex = filteredItems.findIndex(
      (i) => i.id === selectedImage.id,
    );
    if (currentIndex === -1) return;

    let newIndex;
    if (direction === "next") {
      newIndex = (currentIndex + 1) % filteredItems.length;
    } else {
      newIndex =
        (currentIndex - 1 + filteredItems.length) % filteredItems.length;
    }
    setSelectedImage(filteredItems[newIndex]);
  };

  return (
    <div>
      <style jsx>{`
        @media (max-width: 1024px) {
          .masonry-grid {
            column-count: 2 !important;
          }
        }
        @media (max-width: 640px) {
          .masonry-grid {
            column-count: 1 !important;
          }
        }
        .portfolio-item:hover .overlay {
          opacity: 1 !important;
        }
      `}</style>
      {/* Filters */}
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          marginBottom: "2rem",
          overflowX: "auto",
          paddingBottom: "0.5rem",
        }}
      >
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            style={{
              padding: "0.5rem 1.25rem",
              borderRadius: "20px",
              border:
                "1px solid " +
                (filter === cat ? "#C9A962" : "rgba(255,255,255,0.1)"),
              background:
                filter === cat ? "rgba(201, 169, 98, 0.1)" : "transparent",
              color: filter === cat ? "#C9A962" : "rgba(255,255,255,0.6)",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
              whiteSpace: "nowrap",
              transition: "all 0.3s",
            }}
          >
            {cat.charAt(0) + cat.slice(1).toLowerCase().replace("_", " ")}
          </button>
        ))}
      </div>

      {/* Masonry Grid (CSS Columns) */}
      <div
        style={{
          columnCount: 3,
          columnGap: "1rem",
          width: "100%",
        }}
        className="masonry-grid"
      >
        {filteredItems.map((item) => (
          <button
            key={item.id}
            onClick={() => openLightbox(item)}
            type="button"
            aria-label={`View ${item.title || "portfolio item"}`}
            style={{
              breakInside: "avoid",
              marginBottom: "1rem",
              position: "relative",
              borderRadius: "12px",
              overflow: "hidden",
              cursor: "zoom-in",
              width: "100%",
              border: "none",
              padding: 0,
              background: "transparent",
              textAlign: "left"
            }}
            className="portfolio-item"
          >
            {item.type === "VIDEO" ? (
              <video
                src={item.url}
                className="portfolio-video"
                muted
                loop
                playsInline
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  objectFit: "cover",
                }}
                onMouseOver={(e) => e.currentTarget.play()}
                onMouseOut={(e) => e.currentTarget.pause()}
              />
            ) : (
              <img
                src={item.url}
                alt={item.title || "Portfolio"}
                style={{
                  width: "100%",
                  height: "auto",
                  display: "block",
                  transition: "transform 0.5s ease",
                }}
                className="portfolio-img"
              />
            )}

            {/* Hover Overlay */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(to top, rgba(0,0,0,0.8), transparent)",
                opacity: 0,
                transition: "opacity 0.3s",
                display: "flex",
                flexDirection: "column",
                justifyContent: "flex-end",
                padding: "1rem",
                pointerEvents: "none",
              }}
              className="overlay"
            >
              {item.type === "VIDEO" && (
                <span
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%,-50%)",
                    fontSize: "3rem",
                  }}
                >
                  ▶
                </span>
              )}
              <span style={{ color: "#fff", fontWeight: 600 }}>
                {item.title}
              </span>
              <span
                style={{ color: "rgba(255,255,255,0.7)", fontSize: "0.8rem" }}
              >
                {item.category}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(0,0,0,0.95)",
            backdropFilter: "blur(10px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
          }}
          onClick={closeLightbox}
        >
          {/* Close Button */}
          <button
            onClick={closeLightbox}
            style={{
              position: "absolute",
              top: "20px",
              right: "20px",
              background: "rgba(255,255,255,0.1)",
              border: "none",
              borderRadius: "50%",
              width: "40px",
              height: "40px",
              color: "white",
              cursor: "pointer",
              zIndex: 10,
            }}
          >
            ✕
          </button>

          {/* Navigation */}
          <button
            onClick={(e) => navigateLightbox("prev", e)}
            style={{
              position: "absolute",
              left: "20px",
              background: "transparent",
              border: "none",
              color: "white",
              fontSize: "2rem",
              cursor: "pointer",
              padding: "2rem",
            }}
          >
            ‹
          </button>

          <div
            style={{
              position: "relative",
              maxWidth: "90vw",
              maxHeight: "90vh",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {selectedImage.type === "VIDEO" ? (
              <video
                src={selectedImage.url}
                controls
                autoPlay
                style={{
                  maxWidth: "100%",
                  maxHeight: "80vh",
                  borderRadius: "8px",
                  boxShadow: "0 0 50px rgba(0,0,0,0.5)",
                }}
              />
            ) : (
              <div style={{ position: "relative", width: "100%", height: "80vh" }}>
                <Image
                  src={selectedImage.url}
                  alt={selectedImage.title || "Selected"}
                  fill
                  style={{
                    objectFit: "contain",
                    borderRadius: "8px",
                    filter: "drop-shadow(0 0 50px rgba(0,0,0,0.5))",
                  }}
                  priority
                />
              </div>
            )}
            <div style={{ marginTop: "1rem", textAlign: "center" }}>
              <h3 style={{ color: "white", margin: 0 }}>
                {selectedImage.title}
              </h3>
              <p
                style={{
                  color: "rgba(255,255,255,0.6)",
                  margin: "0.5rem 0 0 0",
                }}
              >
                {selectedImage.caption}
              </p>
            </div>
          </div>

          <button
            onClick={(e) => navigateLightbox("next", e)}
            style={{
              position: "absolute",
              right: "20px",
              background: "transparent",
              border: "none",
              color: "white",
              fontSize: "2rem",
              cursor: "pointer",
              padding: "2rem",
            }}
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
