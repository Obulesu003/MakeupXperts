"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import styles from "./ServiceCards.module.css";

const services = [
  {
    id: "bridal",
    title: "Bridal",
    subtitle: "Complete Transformation",
    description: "Pre-wedding trial • HD Airbrush • Hair & Draping",
    price: "14,999",
    image: "/images/services/bridal-makeup.png",
    featured: true,
    link: "/artists?service=Bridal+Makeup",
  },
  {
    id: "party",
    title: "Party Glam",
    subtitle: "Stand Out",
    description: "Bold looks for every celebration",
    price: "2,999",
    image: "/images/services/party-makeup.png",
    link: "/artists?service=Party+Makeup",
  },
  {
    id: "hd",
    title: "HD Makeup",
    subtitle: "Camera Ready",
    description: "Flawless finish for photoshoots",
    price: "4,499",
    image: "/images/services/hd-makeup.png",
    link: "/artists?service=HD+Makeup",
  },
  {
    id: "hair",
    title: "Hair Styling",
    subtitle: "Expert Artistry",
    description: "Updos • Braids • Event Styling",
    price: "1,999",
    image: "/images/services/hair-styling.png",
    link: "/artists?service=Hair+Styling",
  },
  {
    id: "mehndi",
    title: "Mehndi",
    subtitle: "Traditional Art",
    description: "Bridal • Arabic • Indo-Western",
    price: "2,999",
    image: "/images/services/mehndi.png",
    link: "/artists?service=Mehndi",
  },
];

export default function ServiceCards() {
  return (
    <section className={styles.services}>
      <div className={styles.container}>
        {/* Section Header */}
        <motion.div
          className={styles.header}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className={styles.eyebrow}>Our Services</span>
          <h2 className={styles.title}>Signature Experiences</h2>
          <p className={styles.subtitle}>
            Curated beauty services delivered to your doorstep
          </p>
        </motion.div>

        {/* Featured Service - Bridal */}
        <motion.div
          className={styles.featured}
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          <Link href={services[0].link} className={styles.featuredCard}>
            <div className={styles.featuredImage}>
              <Image
                src={services[0].image}
                alt={services[0].title}
                fill
                sizes="100vw"
                style={{ objectFit: "cover" }}
                priority
              />
              <div className={styles.featuredOverlay} />
            </div>
            <div className={styles.featuredContent}>
              <span className={styles.featuredBadge}>Most Popular</span>
              <h3 className={styles.featuredTitle}>{services[0].title}</h3>
              <p className={styles.featuredSubtitle}>{services[0].subtitle}</p>
              <p className={styles.featuredDesc}>{services[0].description}</p>
              <div className={styles.featuredFooter}>
                <div className={styles.price}>
                  <span className={styles.priceLabel}>Starting at</span>
                  <span className={styles.priceValue}>₹{services[0].price}</span>
                </div>
                <span className={styles.cta}>
                  Book Now
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              </div>
            </div>
          </Link>
        </motion.div>

        {/* Service Grid */}
        <div className={styles.grid}>
          {services.slice(1).map((service, index) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
            >
              <Link href={service.link} className={styles.card}>
                <div className={styles.cardImage}>
                  <Image
                    src={service.image}
                    alt={service.title}
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    style={{ objectFit: "cover" }}
                  />
                  <div className={styles.cardOverlay} />
                </div>
                <div className={styles.cardContent}>
                  <h4 className={styles.cardTitle}>{service.title}</h4>
                  <p className={styles.cardSubtitle}>{service.subtitle}</p>
                  <div className={styles.cardPrice}>
                    <span>From</span>
                    <strong>₹{service.price}</strong>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* CTA */}
        <motion.div
          className={styles.footer}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Link href="/artists" className={styles.viewAll}>
            View All Services
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
