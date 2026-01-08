"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "./landing.module.css";

export default function RegisterLandingPage() {
  const [hoveredPanel, setHoveredPanel] = useState<
    "customer" | "artist" | null
  >(null);

  return (
    <div className={styles.container}>
      {/* Background Elements */}
      <div className={styles.backgroundGlow} />

      {/* Main Content */}
      <div className={styles.content}>
        {/* Header */}
        <div className={styles.header}>
          <span className={styles.badge}>Join Our Platform</span>
          <h1 className={styles.title}>Create Your Account</h1>
          <p className={styles.subtitle}>
            Choose how you&apos;d like to join Bangalore&apos;s premier makeup artist
            platform
          </p>
        </div>

        {/* Cards Container */}
        <div className={styles.cardsContainer}>
          {/* Customer Card */}
          <Link
            href="/register/customer"
            className={`${styles.card} ${hoveredPanel === "artist" ? styles.dimmed : ""}`}
            onMouseEnter={() => setHoveredPanel("customer")}
            onMouseLeave={() => setHoveredPanel(null)}
          >
            <div className={styles.cardIcon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                />
              </svg>
            </div>

            <div className={styles.cardContent}>
              <span className={styles.cardLabel}>For Clients</span>
              <h2 className={styles.cardTitle}>Customer</h2>
              <p className={styles.cardDescription}>
                Find and book professional makeup artists for your special
                occasions
              </p>

              <ul className={styles.featureList}>
                <li>
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Browse verified artists
                </li>
                <li>
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Read genuine reviews
                </li>
                <li>
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Instant booking
                </li>
              </ul>
            </div>

            <span className={styles.cardCta}>
              Get Started
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </Link>

          {/* Divider */}
          <div className={styles.divider}>
            <span>OR</span>
          </div>

          {/* Artist Card */}
          <Link
            href="/register/artist"
            className={`${styles.card} ${styles.artistCard} ${hoveredPanel === "customer" ? styles.dimmed : ""}`}
            onMouseEnter={() => setHoveredPanel("artist")}
            onMouseLeave={() => setHoveredPanel(null)}
          >
            <div className={styles.cardIcon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.53 16.122a3 3 0 00-5.78 1.128 2.25 2.25 0 01-2.4 2.245 4.5 4.5 0 008.4-2.245c0-.399-.078-.78-.22-1.128zm0 0a15.998 15.998 0 003.388-1.62m-5.043-.025a15.994 15.994 0 011.622-3.395m3.42 3.42a15.995 15.995 0 004.764-4.648l3.876-5.814a1.151 1.151 0 00-1.597-1.597L14.146 6.32a15.996 15.996 0 00-4.649 4.763m3.42 3.42a6.776 6.776 0 00-3.42-3.42"
                />
              </svg>
            </div>

            <div className={styles.cardContent}>
              <span className={styles.cardLabel}>For Professionals</span>
              <h2 className={styles.cardTitle}>Artist</h2>
              <p className={styles.cardDescription}>
                Showcase your portfolio and grow your beauty business with us
              </p>

              <ul className={styles.featureList}>
                <li>
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Free portfolio page
                </li>
                <li>
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Only 20% commission
                </li>
                <li>
                  <svg viewBox="0 0 20 20" fill="currentColor">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  Booking management
                </li>
              </ul>
            </div>

            <span className={styles.cardCta}>
              Join Now
              <svg viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          </Link>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <p>
            Already have an account? <Link href="/login">Sign in here</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
