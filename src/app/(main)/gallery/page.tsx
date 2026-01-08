"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./page.module.css";

// Sample portfolio data - in production, this would come from the database
const portfolioItems = [
  {
    id: "1",
    title: "Royal Bridal Look",
    category: "BRIDAL",
    url: "/gallery/bridal-1.png",
    artist: "Priya Sharma",
  },
  {
    id: "2",
    title: "Elegant Reception Bride",
    category: "BRIDAL",
    url: "/gallery/bridal-1.png",
    artist: "Ananya Das",
  },
  {
    id: "3",
    title: "High Fashion Editorial",
    category: "EDITORIAL",
    url: "/gallery/editorial-1.png",
    artist: "Meera Reddy",
  },
  {
    id: "4",
    title: "Magazine Cover Look",
    category: "EDITORIAL",
    url: "/gallery/editorial-1.png",
    artist: "Priya Sharma",
  },
  {
    id: "5",
    title: "Glamorous Night Out",
    category: "PARTY",
    url: "/gallery/party-1.png",
    artist: "Kavita Menon",
  },
  {
    id: "6",
    title: "Cocktail Party Glam",
    category: "PARTY",
    url: "/gallery/party-1.png",
    artist: "Ananya Das",
  },
  {
    id: "7",
    title: "Ethereal Fantasy",
    category: "FANTASY",
    url: "/gallery/fantasy-1.png",
    artist: "Meera Reddy",
  },
  {
    id: "8",
    title: "Mystical Goddess",
    category: "FANTASY",
    url: "/gallery/fantasy-1.png",
    artist: "Priya Sharma",
  },
];

const categories = [
  { id: "ALL", label: "All Looks" },
  { id: "BRIDAL", label: "Bridal" },
  { id: "EDITORIAL", label: "Editorial" },
  { id: "PARTY", label: "Party" },
  { id: "FANTASY", label: "Fantasy" },
  { id: "MEHNDI", label: "Mehndi" },
];

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [selectedImage, setSelectedImage] = useState<
    (typeof portfolioItems)[0] | null
  >(null);

  const filteredItems =
    activeCategory === "ALL"
      ? portfolioItems
      : portfolioItems.filter((item) => item.category === activeCategory);

  return (
    <div className={styles.galleryPage}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.heroLabel}>Our Work</span>
          <h1 className={styles.heroTitle}>
            <span className={styles.outlined}>MAKEUP</span>
            <span className={styles.filled}>SHOWCASE</span>
          </h1>
          <p className={styles.heroText}>
            Explore stunning transformations by Bangalore&apos;s finest makeup
            artists
          </p>
        </div>
      </section>

      {/* Category Filters */}
      <section className={styles.filters}>
        <div className={styles.container}>
          <div className={styles.filterTabs}>
            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`${styles.filterTab} ${activeCategory === cat.id ? styles.active : ""}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Masonry Gallery */}
      <section className={styles.gallery}>
        <div className={styles.container}>
          <div className={styles.masonryGrid}>
            {filteredItems.map((item, index) => (
              <div
                key={item.id}
                className={`${styles.galleryItem} ${styles[`item${(index % 4) + 1}`]}`}
                onClick={() => setSelectedImage(item)}
              >
                <div className={styles.imageWrapper}>
                  <Image
                    src={item.url}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className={styles.image}
                  />
                  <div className={styles.overlay}>
                    <span className={styles.category}>{item.category}</span>
                    <h3 className={styles.itemTitle}>{item.title}</h3>
                    <p className={styles.artist}>by {item.artist}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {selectedImage && (
        <div className={styles.lightbox} onClick={() => setSelectedImage(null)}>
          <button
            className={styles.closeButton}
            onClick={() => setSelectedImage(null)}
          >
            <svg
              viewBox="0 0 24 24"
              width="32"
              height="32"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
          <div
            className={styles.lightboxContent}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.lightboxImage}>
              <Image
                src={selectedImage.url}
                alt={selectedImage.title}
                fill
                sizes="90vw"
                className={styles.image}
              />
            </div>
            <div className={styles.lightboxInfo}>
              <span className={styles.lightboxCategory}>
                {selectedImage.category}
              </span>
              <h2 className={styles.lightboxTitle}>{selectedImage.title}</h2>
              <p className={styles.lightboxArtist}>by {selectedImage.artist}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
