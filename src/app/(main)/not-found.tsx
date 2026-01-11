import Link from "next/link";
import styles from "./not-found.module.css";

export const dynamic = "force-dynamic";

export default function NotFound() {
  return (
    <div className={styles.container}>
      <h1 className={styles.errorCode}>404</h1>
      <h2 className={styles.title}>Page Not Found</h2>
      <p className={styles.description}>
        Sorry, we couldn&apos;t find the page you&apos;re looking for. It might have been
        moved or doesn&apos;t exist.
      </p>
      <Link href="/" className={styles.link}>
        Return Home
      </Link>
    </div>
  );
}
