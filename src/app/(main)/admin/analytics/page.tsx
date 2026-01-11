import nextDynamic from "next/dynamic";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

// Dynamic import with SSR disabled to prevent build-time evaluation
// of components and their dependencies (like API routes or env-dependent libs).
const AnalyticsContent = nextDynamic(() => import("./AnalyticsContent"), {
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
