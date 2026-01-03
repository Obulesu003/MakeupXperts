import styles from './page.module.css';

export default function AboutPage() {
  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.container}>
          <span className={styles.label}>About Us</span>
          <h1 className={styles.title}>
            <span className={styles.outlined}>CONNECTING</span>
            <span className={styles.filled}>BEAUTY & TALENT</span>
          </h1>
        </div>
      </section>

      {/* Mission */}
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.missionGrid}>
            <div className={styles.missionContent}>
              <h2>Our Mission</h2>
              <p>
                Makeup K Xperts is Bangalore's premier platform connecting clients with 
                exceptional makeup artists. We believe everyone deserves to feel 
                beautiful, and every talented artist deserves to be discovered.
              </p>
              <p>
                Our platform makes it easy to find, compare, and book verified 
                makeup professionals for weddings, parties, and special occasions.
              </p>
            </div>
            <div className={styles.statsGrid}>
              <div className={styles.stat}>
                <span className={styles.statNumber}>500+</span>
                <span className={styles.statLabel}>Registered Artists</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statNumber}>60+</span>
                <span className={styles.statLabel}>Areas Covered</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statNumber}>1000+</span>
                <span className={styles.statLabel}>Happy Clients</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statNumber}>4.8★</span>
                <span className={styles.statLabel}>Avg Rating</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className={styles.sectionDark}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>How It Works</h2>
          <div className={styles.processGrid}>
            <div className={styles.processCard}>
              <span className={styles.processNumber}>01</span>
              <h3>For Clients</h3>
              <ul>
                <li>Browse verified makeup artists in your city</li>
                <li>View portfolios, reviews, and pricing</li>
                <li>Connect directly via WhatsApp or call</li>
                <li>Book your perfect artist</li>
              </ul>
            </div>
            <div className={styles.processCard}>
              <span className={styles.processNumber}>02</span>
              <h3>For Artists</h3>
              <ul>
                <li>Register for FREE on our platform</li>
                <li>Showcase your portfolio and services</li>
                <li>Receive client inquiries directly</li>
                <li>Pay 20% commission only on confirmed bookings</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className={styles.section}>
        <div className={styles.container}>
          <h2 className={styles.sectionTitle}>Why Choose Makeup K Xperts</h2>
          <div className={styles.featuresGrid}>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>✓</span>
              <h3>Verified Professionals</h3>
              <p>Every artist is reviewed and verified before going live</p>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>💰</span>
              <h3>Transparent Pricing</h3>
              <p>See all service prices upfront - no hidden charges</p>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>⭐</span>
              <h3>Genuine Reviews</h3>
              <p>Read authentic reviews from real clients</p>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>📱</span>
              <h3>Direct Connection</h3>
              <p>Connect directly with artists via WhatsApp</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
