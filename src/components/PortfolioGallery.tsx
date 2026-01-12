"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";

interface PortfolioItem {
  id: string;
  url: string;
  type: "IMAGE" | "VIDEO";
  category: string;
  title?: string;
  caption?: string;
  beforeImage?: string;
  featured?: boolean;
}

interface PortfolioGalleryProps {
  portfolio: PortfolioItem[];
}

// Helper component for Before/After Slider
function BeforeAfterSlider({ before, after }: { before: string; after: string }) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    setSliderPosition((x / rect.width) * 100);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.touches[0].clientX - rect.left, rect.width));
    setSliderPosition((x / rect.width) * 100);
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onTouchMove={handleTouchMove}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '800px', // Limit width for better aspect ratio
        aspectRatio: '1',  // Or adapt to image ratio
        borderRadius: '8px',
        overflow: 'hidden',
        cursor: 'ew-resize',
        userSelect: 'none',
        maxHeight: '70vh'
      }}
    >
      {/* After Image (Background) */}
      <img
        src={after}
        alt="After"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
      
      {/* Before Image (Foreground - Clipped) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          clipPath: `inset(0 ${100 - sliderPosition}% 0 0)`,
        }}
      >
        <img
          src={before}
          alt="Before"
          style={{
             width: '100%',
             height: '100%',
             objectFit: 'cover', // Must match After image
          }}
        />
        {/* Label */}
        <span style={{ position: 'absolute', top: 10, left: 10, background: 'rgba(0,0,0,0.6)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>Before</span>
      </div>

       {/* Slider Handle */}
       <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${sliderPosition}%`,
          width: '2px',
          background: 'white',
          zIndex: 10,
        }}
      >
         <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '30px',
            height: '30px',
            borderRadius: '50%',
            background: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
            color: '#333',
            fontSize: '16px'
         }}>
             ⇄
         </div>
      </div>
       <span style={{ position: 'absolute', top: 10, right: 10, background: 'rgba(0,0,0,0.6)', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>After</span>
    </div>
  );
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
    ...Array.from(new Set(portfolio.map((item) => item.category))).filter(Boolean),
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
      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          marginBottom: "2rem",
          paddingBottom: "0.5rem",
          overflowX: "auto"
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
          width: "100%",
        }}
        className="masonry-grid"
      >
        {filteredItems.map((item) => (
          <div
            key={item.id}
            onClick={() => openLightbox(item)}
            role="button"
            tabIndex={0}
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
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                openLightbox(item);
              }
            }}
          >
            {/* Image Item - Optimized */}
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
                  aspectRatio: "3/4", // Consistent aspect ratio
                  borderRadius: "12px",
                }}
                onMouseOver={(e) => e.currentTarget.play()}
                onMouseOut={(e) => e.currentTarget.pause()}
              />
            ) : (
                <div style={{ position: 'relative', width: '100%', aspectRatio: '3/4', borderRadius: '12px', overflow: 'hidden', background: '#2a2a2a' }}>
                    <Image
                        src={item.url}
                        alt={item.title || "Portfolio"}
                        fill
                        sizes="(max-width: 768px) 50vw, 33vw"
                        style={{
                           objectFit: "cover",
                           transition: "transform 0.5s ease",
                        }}
                        className="portfolio-img"
                    />
                    {item.beforeImage && (
                        <div style={{
                            position: 'absolute',
                            top: 10,
                            right: 10,
                            background: 'rgba(0,0,0,0.6)',
                            color: 'white',
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '10px',
                            fontWeight: 'bold',
                            border: '1px solid rgba(255,255,255,0.2)',
                            zIndex: 2
                        }}>
                            BEFORE / AFTER
                        </div>
                    )}
                </div>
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
              maxWidth: "100%",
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
            ) : selectedImage.beforeImage ? (
                 <BeforeAfterSlider before={selectedImage.beforeImage} after={selectedImage.url} />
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
