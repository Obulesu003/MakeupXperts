"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import styles from "@/app/(main)/page.module.css";
import VideoBackground from "@/components/VideoBackground";

// Intersection Observer hook for scroll animations
function useScrollAnimation() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.visible);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" },
    );

    const elements = ref.current?.querySelectorAll(`.${styles.animate}`);
    elements?.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return ref;
}

type HomeClientProps = {
  featuredArtists: any[];
};

export default function HomeClient({ featuredArtists }: HomeClientProps) {
  const containerRef = useScrollAnimation();

  return (
    <div ref={containerRef}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <VideoBackground
          imageSrc="/images/services/bridal-makeup.png"
          alt="Professional Makeup Artist"
        />

        <div className={styles.heroOverlay}></div>
        <div className={styles.heroGradient}></div>

        <div className={styles.heroContainer}>
          <div className={styles.heroContent}>
            <h1 className={styles.heroHeadline}>
              Your Beauty,
              <br />
              <span className={styles.heroAccent}>Elevated</span>
            </h1>
            <p className={styles.heroSubheadline}>
              Connect with Bangalore&apos;s top-rated makeup artists. Professional
              bridal, party, and event makeup delivered to your doorstep.
            </p>
            <div className={styles.heroActions}>
              <Link href="/artists" className={styles.heroPrimaryBtn}>
                <span>Find Your Artist</span>
                <svg
                  viewBox="0 0 24 24"
                  width="20"
                  height="20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
              <Link href="/book" className={styles.heroSecondaryBtn}>
                <span>Book Now</span>
              </Link>
            </div>
          </div>
        </div>

        <div className={styles.scrollIndicator}>
          <span>Scroll to explore</span>
          <div className={styles.scrollArrow}>
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M12 5v14M5 12l7 7 7-7" />
            </svg>
          </div>
        </div>
      </section>

      {/* Services Section - Bento Grid Layout */}
      <section className={styles.services}>
        <div className={styles.container}>
          <div className={`${styles.sectionHeader} ${styles.animate}`}>
            <span className={styles.sectionLabel}>Our Expertise</span>
            <h2 className={styles.sectionTitle}>Signature Services</h2>
            <p className={styles.sectionDesc}>
              Curated experiences • Premium quality • At your doorstep
            </p>
          </div>

          {/* Bento Grid - Modular Layout */}
          <div className={styles.bentoGrid}>
            {/* Large Box - Bridal (Spans 2 columns, 2 rows) */}
            <div
              className={`${styles.bentoBox} ${styles.bentoLarge} ${styles.animate}`}
            >
              <div className={styles.bentoImage}>
                <Image
                  src="/images/services/bridal-makeup.png"
                  alt="Bridal Makeup"
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div className={styles.bentoContent}>
                <span className={styles.bentoBadge}>Most Booked</span>
                <h3>Bridal Perfection</h3>
                <p>Complete bridal transformation with pre-wedding trial</p>
                <ul className={styles.bentoFeatures}>
                  <li>✓ Pre-bridal trial session</li>
                  <li>✓ HD + Airbrush makeup</li>
                  <li>✓ Hair styling & draping</li>
                  <li>✓ Touch-up kit included</li>
                </ul>
                <div className={styles.bentoFooter}>
                  <div className={styles.bentoPrice}>
                    <span>Starts from</span>
                    <strong>₹14,999</strong>
                  </div>
                  <Link
                    href="/artists?service=Bridal+Makeup"
                    className={styles.bentoBtn}
                  >
                    Book Now →
                  </Link>
                </div>
              </div>
            </div>

            {/* Medium Box - Party (Spans 1 column, 1 row) */}
            <div
              className={`${styles.bentoBox} ${styles.bentoMedium} ${styles.animate}`}
              style={{ transitionDelay: "0.1s" }}
            >
              <div className={styles.bentoImage}>
                <Image
                  src="/images/services/party-makeup.png"
                  alt="Party Makeup"
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div className={styles.bentoContent}>
                <span
                  className={`${styles.bentoBadge} ${styles.badgeTrending}`}
                >
                  Trending
                </span>
                <h3>Party Glam</h3>
                <p>Stand out at every celebration</p>
                <div className={styles.bentoFooter}>
                  <div className={styles.bentoPrice}>
                    <span>Starts from</span>
                    <strong>₹2,999</strong>
                  </div>
                  <Link
                    href="/artists?service=Party+Makeup"
                    className={styles.bentoBtn}
                  >
                    View →
                  </Link>
                </div>
              </div>
            </div>

            {/* Medium Box - HD Makeup */}
            <div
              className={`${styles.bentoBox} ${styles.bentoMedium} ${styles.animate}`}
              style={{ transitionDelay: "0.2s" }}
            >
              <div className={styles.bentoImage}>
                <Image
                  src="/images/services/hd-makeup.png"
                  alt="HD Makeup"
                  fill
                  sizes="(max-width: 768px) 100vw, 25vw"
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div className={styles.bentoContent}>
                <h3>HD Makeup</h3>
                <p>Camera-ready perfection</p>
                <div className={styles.bentoFooter}>
                  <div className={styles.bentoPrice}>
                    <span>Starts from</span>
                    <strong>₹4,499</strong>
                  </div>
                  <Link
                    href="/artists?service=HD+Makeup"
                    className={styles.bentoBtn}
                  >
                    View →
                  </Link>
                </div>
              </div>
            </div>

            {/* Small Box - Hair Styling */}
            <div
              className={`${styles.bentoBox} ${styles.bentoSmall} ${styles.animate}`}
              style={{ transitionDelay: "0.3s" }}
            >
              <div className={styles.bentoImage}>
                <Image
                  src="/images/services/hair-styling.png"
                  alt="Hair Styling"
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div className={styles.bentoContent}>
                <h4>Hair Artistry</h4>
                <div className={styles.bentoFooter}>
                  <div className={styles.bentoPrice}>
                    <span>Starts from</span>
                    <strong>₹1,999</strong>
                  </div>
                  <Link
                    href="/artists?service=Hair+Styling"
                    className={styles.bentoBtn}
                  >
                    →
                  </Link>
                </div>
              </div>
            </div>

            {/* Small Box - Mehndi */}
            <div
              className={`${styles.bentoBox} ${styles.bentoSmall} ${styles.animate}`}
              style={{ transitionDelay: "0.4s" }}
            >
              <div className={styles.bentoImage}>
                <Image
                  src="/images/services/mehndi.png"
                  alt="Mehndi"
                  fill
                  sizes="(max-width: 768px) 50vw, 20vw"
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div className={styles.bentoContent}>
                <h4>Mehndi Design</h4>
                <div className={styles.bentoFooter}>
                  <div className={styles.bentoPrice}>
                    <span>Starts from</span>
                    <strong>₹2,999</strong>
                  </div>
                  <Link
                    href="/artists?service=Mehndi"
                    className={styles.bentoBtn}
                  >
                    →
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Browse All CTA */}
          <div className={`${styles.servicesFooter} ${styles.animate}`}>
            <Link href="/artists" className={styles.btnOutline}>
              Browse All Services & Artists
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className={styles.howItWorks}>
        <div className={styles.container}>
          <div className={`${styles.sectionHeader} ${styles.animate}`}>
            <span className={styles.sectionLabel}>Simple Process</span>
            <h2 className={styles.sectionTitle}>How It Works</h2>
          </div>
          <div className={styles.stepsGrid}>
            {[
              {
                num: "01",
                title: "Browse Artists",
                desc: "Explore our curated selection of professional makeup artists in your city",
              },
              {
                num: "02",
                title: "View Portfolios",
                desc: "Check their work, reviews, pricing, and expertise to find your perfect match",
              },
              {
                num: "03",
                title: "Book & Connect",
                desc: "Send an inquiry or connect directly via WhatsApp to discuss your requirements",
              },
            ].map((step, index) => (
              <div
                key={step.num}
                className={`${styles.step} ${styles.animate}`}
                style={{ transitionDelay: `${index * 0.15}s` }}
              >
                <span className={styles.stepNumber}>{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Artists Section */}
      <section className={styles.forArtists}>
        <div className={styles.container}>
          <div className={`${styles.artistsContent} ${styles.animate}`}>
            <span className={styles.sectionLabel}>For Makeup Artists</span>
            <h2 className={styles.artistsTitle}>
              Grow Your <span className={styles.gold}>Business</span>
            </h2>
            <p className={styles.artistsText}>
              Join Bangalore&apos;s premier makeup artist platform. Get discovered by
              clients looking for exceptional talent like yours.
            </p>
            <ul className={styles.benefitsList}>
              <li>
                <span className={styles.checkIcon}>✓</span>
                <strong>Free Registration</strong> — No upfront costs
              </li>
              <li>
                <span className={styles.checkIcon}>✓</span>
                <strong>Pay Only When You Earn</strong> — 20% commission on
                confirmed bookings
              </li>
              <li>
                <span className={styles.checkIcon}>✓</span>
                <strong>Showcase Your Portfolio</strong> — Professional profile
                page
              </li>
              <li>
                <span className={styles.checkIcon}>✓</span>
                <strong>Direct Client Connections</strong> — WhatsApp
                integration
              </li>
            </ul>
            <Link href="/register" className={styles.btnPrimary}>
              Register Now — It&apos;s Free
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div className={`${styles.artistsVisual} ${styles.animate}`}>
            <div className={styles.statsCard}>
              <span className={styles.statNumber}>200+</span>
              <span className={styles.statLabel}>Bangalore Artists</span>
            </div>
            <div className={styles.statsCard}>
              <span className={styles.statNumber}>60+</span>
              <span className={styles.statLabel}>Areas Covered</span>
            </div>
            <div className={styles.statsCard}>
              <span className={styles.statNumber}>500+</span>
              <span className={styles.statLabel}>Happy Clients</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Artists Showcase */}
      <section className={styles.showcase}>
        <div className={styles.container}>
          <div className={`${styles.sectionHeader} ${styles.animate}`}>
            <span className={styles.sectionLabel}>Our Top Talent</span>
            <h2 className={styles.sectionTitle}>Featured Artists</h2>
          </div>
          <div className={`${styles.showcaseGrid} ${styles.animate}`}>
            {featuredArtists && featuredArtists.length > 0
              ? featuredArtists.map((artist, index) => (
                  <div
                    key={artist.id}
                    className={styles.showcaseItem}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <Link
                      href={`/artists/${artist.id}`}
                      className={styles.showcaseImage}
                    >
                      <Image
                        src={
                          artist.profilePicture || "/images/default-avatar.png"
                        }
                        alt={artist.fullName}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        style={{ objectFit: "cover" }}
                      />
                      <div className={styles.showcaseOverlay}>
                        <span className={styles.showcaseCategory}>
                          {artist.city}
                        </span>
                        <h3 className={styles.showcaseTitle}>
                          {artist.fullName}
                        </h3>
                      </div>
                    </Link>
                  </div>
                ))
              : // Fallback if no data
                [1, 2, 3, 4].map((_, index) => (
                  <div key={index} className={styles.showcaseItem}>
                    <div
                      className={styles.showcaseImage}
                      style={{
                        background: "#eee",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <span style={{ color: "#999" }}>
                        Artist Slot Available
                      </span>
                    </div>
                  </div>
                ))}
          </div>
          <div className={`${styles.showcaseCta} ${styles.animate}`}>
            <Link href="/artists" className={styles.btnOutline}>
              View All Artists
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className={styles.trust}>
        <div className={styles.container}>
          <div className={`${styles.trustContent} ${styles.animate}`}>
            <h2 className={styles.trustTitle}>Serving All of Bangalore</h2>
            <p className={styles.trustText}>
              From Koramangala to Whitefield, Indiranagar to Electronic City —
              we connect you with verified makeup artists near you.
            </p>
          </div>
          <div className={`${styles.cities} ${styles.animate}`}>
            {[
              "Koramangala",
              "Indiranagar",
              "Whitefield",
              "HSR Layout",
              "JP Nagar",
              "BTM Layout",
              "Marathahalli",
              "Jayanagar",
              "Banashankari",
              "Electronic City",
              "Hebbal",
              "Yelahanka",
            ].map((area, index) => (
              <Link
                href={`/artists?location=${encodeURIComponent(area)}`}
                key={area}
                className={styles.cityLink}
                style={{ transitionDelay: `${index * 0.05}s` }}
              >
                {area}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
