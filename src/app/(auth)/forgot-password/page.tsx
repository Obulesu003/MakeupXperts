"use client";

import { useState } from "react";
import Link from "next/link";
import styles from "../../(main)/login/page.module.css"; // Reuse login styles for consistency

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Real API Call
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        throw new Error("Request failed");
      }
      
      setIsSubmitted(true);
    } catch (_err) {
      setError("Failed to send reset email. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginCard}>
        <div className={styles.header}>
          <h1>Reset Password</h1>
          <p>Enter your email to receive instructions</p>
        </div>

        {isSubmitted ? (
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                background: "rgba(16, 185, 129, 0.1)",
                color: "#34d399",
                padding: "1rem",
                borderRadius: "12px",
                marginBottom: "1.5rem",
              }}
            >
              Check your email! We&apos;ve sent password reset instructions to{" "}
              <strong>{email}</strong>
            </div>
            <Link href="/login" className={styles.submitBtn} style={{ display: 'block', textDecoration: 'none' }}>
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.form}>
            {error && <div className={styles.error} role="alert">{error}</div>}

            <div className={styles.formGroup}>
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-label="Email Address"
              />
            </div>

            <button
              type="submit"
              className={styles.submitBtn}
              disabled={isLoading}
            >
              {isLoading ? "Sending..." : "Send Reset Link"}
            </button>

            <div className={styles.footer} style={{ marginTop: "1.5rem" }}>
              <Link href="/login">← Back to Login</Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
