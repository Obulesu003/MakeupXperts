"use client";

import dynamic from "next/dynamic";
import styles from "./page.module.css";

// Dynamic import with SSR disabled to prevent build-time "Invalid URL" errors
// caused by client-side logic attempting execution during static generation.
const AnalyticsContent = dynamic(() => import("./AnalyticsContent"), {
  ssr: false,
  loading: () => (
    <div className={styles.loadingContainer}>
      <div className={styles.spinner}></div>
      <p>Loading analytics dashboard...</p>
    </div>
  ),
});

export default function AdminAnalyticsPage() {
  return <AnalyticsContent />;
}
