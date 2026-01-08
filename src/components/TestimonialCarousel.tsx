"use client";

import { useState, useEffect } from "react";
import styles from "./TestimonialCarousel.module.css";

interface Testimonial {
  id: number;
  name: string;
  role: string;
  image: string;
  quote: string;
  rating: number;
}

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Priya Sharma",
    role: "Bride",
    image: "/images/testimonials/priya.jpg",
    quote:
      "Absolutely stunning bridal makeup! The artist understood exactly what I wanted and made me feel like a princess on my special day.",
    rating: 5,
  },
  {
    id: 2,
    name: "Ananya Reddy",
    role: "Party Client",
    image: "/images/testimonials/ananya.jpg",
    quote:
      "Professional, punctual, and incredibly talented. My party makeup lasted all night and I received so many compliments!",
    rating: 5,
  },
  {
    id: 3,
    name: "Meera Patel",
    role: "Corporate Event",
    image: "/images/testimonials/meera.jpg",
    quote:
      "The HD makeup was flawless for our corporate photoshoot. Camera-ready perfection from start to finish.",
    rating: 5,
  },
];

export default function TestimonialCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [isPaused]);

  const current = testimonials[currentIndex];

  return (
    <div
      className={styles.carousel}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className={styles.card}>
        <div className={styles.rating}>
          {[...Array(current.rating)].map((_, i) => (
            <svg
              key={i}
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="currentColor"
            >
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>
          ))}
        </div>

        <p className={styles.quote}>&quot;{current.quote}&quot;</p>

        <div className={styles.author}>
          <div className={styles.authorImage}>
            <div className={styles.placeholder}>{current.name[0]}</div>
          </div>
          <div className={styles.authorInfo}>
            <strong>{current.name}</strong>
            <span>{current.role}</span>
          </div>
        </div>

        <div className={styles.indicators}>
          {testimonials.map((_, index) => (
            <button
              key={index}
              className={`${styles.indicator} ${index === currentIndex ? styles.active : ""}`}
              onClick={() => setCurrentIndex(index)}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
