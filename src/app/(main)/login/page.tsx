"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signIn, useSession } from "next-auth/react";
import styles from "./page.module.css";

import GoogleSignInButton from "@/components/GoogleSignInButton";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  
  // Handle both 'from' (from middleware) and 'callbackUrl' (from next-auth) parameters
  const callbackUrl = searchParams.get("callbackUrl") || searchParams.get("from") || "/";

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  // Redirect authenticated users to their dashboard
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      const role = (session.user as any).role;
      if (role === "ADMIN") {
        router.replace("/admin");
      } else if (role === "ARTIST") {
        router.replace("/dashboard");
      } else if (role === "CUSTOMER") {
        router.replace("/customer/dashboard");
      } else {
        // SECURITY: Open Redirect Protection
        // Only allow relative paths or same-origin URLs
        let safeCallbackUrl = "/";
        if (callbackUrl && (callbackUrl.startsWith("/") || callbackUrl.startsWith(window.location.origin))) {
           safeCallbackUrl = callbackUrl;
        }
        router.replace(safeCallbackUrl);
      }
    } else if (status === "unauthenticated") {
      // User is definitely not logged in, show the form
      setIsCheckingAuth(false);
    }
  }, [status, session, router, callbackUrl]);

  // Timeout to prevent infinite loading - show form after 3 seconds regardless
  useEffect(() => {
    const timeout = setTimeout(() => {
      setIsCheckingAuth(false);
    }, 3000);
    return () => clearTimeout(timeout);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });

      if (result?.error) {
        setError("Invalid email or password");
      } else {
        // Just refresh the session/router. The useEffect will handle the redirect 
        // once the status changes to "authenticated".
        router.refresh(); 
      }
    } catch (err) {
      setError("An error occurred during login");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading state while checking authentication (max 3 seconds)
  if (isCheckingAuth && status === "loading") {
    return (
      <div className={styles.loginPage}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "50vh" }}>
          <div style={{ 
            width: 40, 
            height: 40, 
            border: "3px solid rgba(255,255,255,0.1)", 
            borderTop: "3px solid var(--color-gold)", 
            borderRadius: "50%", 
            animation: "spin 1s linear infinite" 
          }} />
        </div>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className={styles.loginPage}>
      <div className={styles.loginCard}>
        <div className={styles.header}>
          <h1>Welcome Back</h1>
          <p>Sign in to your account</p>
        </div>

        {/* Google SSO */}
        <GoogleSignInButton mode="signin" callbackUrl={callbackUrl} />

        {/* Divider */}
        <div className={styles.divider}>
          <div className={styles.dividerLine} />
          <span className={styles.dividerText}>or continue with email</span>
          <div className={styles.dividerLine} />
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.error} role="alert">{error}</div>}

          <div className={styles.formGroup}>
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
              aria-label="Email Address"
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              required
              aria-label="Password"
            />
          </div>

          <div className={styles.forgotPassword}>
            <Link href="/forgot-password" className={styles.forgotPasswordLink}>
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            className={styles.submitBtn}
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Registration link */}
        <div className={styles.footer}>
          <p>
            Don&apos;t have an account?{" "}
            <Link href="/register">Create new account</Link>
          </p>
          <p>
            <Link href="/">← Back to Home</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
