"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import styles from "@/app/(main)/page.module.css";
import VideoBackground from "@/components/VideoBackground";
import { FadeIn, StaggerContainer, StaggerItem, HoverScale } from "@/components/animations";
import { AnimatedCounter } from "@/components/animations/AnimatedCounter";
import { MagneticButton } from "@/components/animations/MagneticButton";
import ServiceCards from "@/components/home/ServiceCards";

type HomeClientProps = {
  featuredArtists: any[];
};

export default function HomeClient({ featuredArtists }: HomeClientProps) {
  return (
    <div>
      {/* Hero Section */}
      <section className={styles.hero}>
        <VideoBackground
          imageSrc="/images/services/bridal-makeup.png"
          alt="Professional Makeup Artist"
          priority={true}
        />

        <div className={styles.heroOverlay}></div>
        <div className={styles.heroGradient}></div>

        <motion.div 
          className={styles.heroContainer}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <div className={styles.heroContent}>
            <motion.h1 
              className={styles.heroHeadline}
              initial={{ opacity: 0, y: 60, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              Your Beauty,
              <br />
              <motion.span 
                className={styles.heroAccent}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                Elevated
              </motion.span>
            </motion.h1>
            <motion.p 
              className={styles.heroSubheadline}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
              Connect with Bangalore&apos;s top-rated makeup artists. Professional
              bridal, party, and event makeup delivered to your doorstep.
            </motion.p>
            <motion.div 
              className={styles.heroActions}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
            >
              <MagneticButton>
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
              </MagneticButton>
              <MagneticButton>
                <Link href="/book" className={styles.heroSecondaryBtn}>
                  <span>Book Now</span>
                </Link>
              </MagneticButton>
            </motion.div>
          </div>
        </motion.div>

        <motion.div 
          className={styles.scrollIndicator}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
        >
          <span>Scroll to explore</span>
          <motion.div 
            className={styles.scrollArrow}
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          >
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
          </motion.div>
        </motion.div>
      </section>

      {/* Services Section - Premium Design */}
      <ServiceCards />

      {/* How It Works Section */}
      <section className={styles.howItWorks}>
        <div className={styles.container}>
          <FadeIn>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionLabel}>Simple Process</span>
              <h2 className={styles.sectionTitle}>How It Works</h2>
            </div>
          </FadeIn>
          <StaggerContainer className={styles.stepsGrid} staggerDelay={0.2}>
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
            ].map((step) => (
              <StaggerItem key={step.num}>
                <HoverScale scale={1.03}>
                  <div className={styles.step}>
                    <span className={styles.stepNumber}>{step.num}</span>
                    <h3>{step.title}</h3>
                    <p>{step.desc}</p>
                  </div>
                </HoverScale>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* For Artists Section */}
      <section className={styles.forArtists}>
        <div className={styles.container}>
          <FadeIn direction="left">
            <div className={styles.artistsContent}>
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
              <MagneticButton>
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
              </MagneticButton>
            </div>
          </FadeIn>
          <FadeIn direction="right" delay={0.2}>
            <div className={styles.artistsVisual}>
              <HoverScale>
                <div className={styles.statsCard}>
                  <span className={styles.statNumber}>
                    <AnimatedCounter value={200} suffix="+" duration={2} />
                  </span>
                  <span className={styles.statLabel}>Bangalore Artists</span>
                </div>
              </HoverScale>
              <HoverScale>
                <div className={styles.statsCard}>
                  <span className={styles.statNumber}>
                    <AnimatedCounter value={60} suffix="+" duration={2} />
                  </span>
                  <span className={styles.statLabel}>Areas Covered</span>
                </div>
              </HoverScale>
              <HoverScale>
                <div className={styles.statsCard}>
                  <span className={styles.statNumber}>
                    <AnimatedCounter value={500} suffix="+" duration={2} />
                  </span>
                  <span className={styles.statLabel}>Happy Clients</span>
                </div>
              </HoverScale>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Featured Artists Showcase */}
      <section className={styles.showcase}>
        <div className={styles.container}>
          <FadeIn>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionLabel}>Our Top Talent</span>
              <h2 className={styles.sectionTitle}>Featured Artists</h2>
            </div>
          </FadeIn>
          <StaggerContainer className={styles.showcaseGrid} staggerDelay={0.1}>
            {featuredArtists && featuredArtists.length > 0
              ? featuredArtists.map((artist) => (
                  <StaggerItem key={artist.id}>
                    <HoverScale scale={1.03}>
                      <div className={styles.showcaseItem}>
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
                    </HoverScale>
                  </StaggerItem>
                ))
              : // Fallback if no data
                [1, 2, 3, 4].map((_, index) => (
                  <StaggerItem key={index}>
                    <div className={styles.showcaseItem}>
                      <div
                        className={styles.showcaseImage}
                        style={{
                          background: "linear-gradient(135deg, #1a1a2e, #0d0d0d)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <span style={{ color: "#666" }}>
                          Artist Slot Available
                        </span>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
          </StaggerContainer>
          <FadeIn delay={0.3}>
            <div className={styles.showcaseCta}>
              <MagneticButton>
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
              </MagneticButton>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className={styles.trust}>
        <div className={styles.container}>
          <FadeIn>
            <div className={styles.trustContent}>
              <h2 className={styles.trustTitle}>Serving All of Bangalore</h2>
              <p className={styles.trustText}>
                From Koramangala to Whitefield, Indiranagar to Electronic City —
                we connect you with verified makeup artists near you.
              </p>
            </div>
          </FadeIn>
          <StaggerContainer className={styles.cities} staggerDelay={0.05}>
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
            ].map((area) => (
              <StaggerItem key={area}>
                <Link
                  href={`/artists?location=${encodeURIComponent(area)}`}
                  className={styles.cityLink}
                >
                  {area}
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>
    </div>
  );
}
