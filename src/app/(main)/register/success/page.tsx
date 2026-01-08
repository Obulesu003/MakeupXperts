import Link from "next/link";
import styles from "./page.module.css";

export default function RegistrationSuccess() {
  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <div className={styles.successCard}>
          <div className={styles.icon}>✓</div>
          <h1>Registration Successful!</h1>
          <p>
            Thank you for registering with Makeup Xpert. Your profile has been
            submitted and is under review.
          </p>
          <div className={styles.steps}>
            <div className={styles.step}>
              <span className={styles.stepNumber}>1</span>
              <div>
                <h3>Profile Review</h3>
                <p>Our team will review your profile within 24-48 hours</p>
              </div>
            </div>
            <div className={styles.step}>
              <span className={styles.stepNumber}>2</span>
              <div>
                <h3>Approval Notification</h3>
                <p>You&apos;ll receive an email once your profile is approved</p>
              </div>
            </div>
            <div className={styles.step}>
              <span className={styles.stepNumber}>3</span>
              <div>
                <h3>Complete Your Profile</h3>
                <p>Login to add portfolio photos and complete your profile</p>
              </div>
            </div>
          </div>
          <div className={styles.actions}>
            <Link href="/" className={styles.btnPrimary}>
              Back to Home
            </Link>
            <Link href="/auth/login" className={styles.btnOutline}>
              Login to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
