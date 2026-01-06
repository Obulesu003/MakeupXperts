"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

interface GoogleSignInButtonProps {
  mode?: "signin" | "signup";
  callbackUrl?: string;
  className?: string;
}

export default function GoogleSignInButton({
  mode = "signin",
  callbackUrl = "/complete-profile",
  className = "",
}: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false);
  const [devMessage, setDevMessage] = useState("");
  const router = useRouter();

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setDevMessage("");

    try {
      // Try real Google OAuth first
      // If it fails or redirects to login, the dev endpoint will be used as fallback

      // Detect user type from callback URL
      const userType = callbackUrl.includes("/artist") ? "artist" : "customer";

      // First, try the dev endpoint (works when Google OAuth not configured)
      const devRes = await fetch("/api/auth/dev-google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ callbackUrl, userType }),
      });

      if (devRes.ok) {
        const data = await devRes.json();
        setDevMessage(data.message);

        // Redirect to the callback URL with dev auth params
        setTimeout(() => {
          router.push(data.redirectUrl);
        }, 1500);
        return;
      }

      // If dev endpoint is disabled (Google OAuth is configured), use real OAuth
      await signIn("google", { callbackUrl });
    } catch (error) {
      console.error("Google sign-in error:", error);
      // Fallback to real Google OAuth
      await signIn("google", { callbackUrl });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={loading}
        className={className}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "12px",
          width: "100%",
          padding: "14px 20px",
          background: "white",
          color: "#333",
          border: "1px solid #ddd",
          borderRadius: "8px",
          fontSize: "16px",
          fontWeight: 600,
          cursor: loading ? "not-allowed" : "pointer",
          opacity: loading ? 0.7 : 1,
          transition: "all 0.2s ease",
        }}
        onMouseOver={(e) => {
          if (!loading) {
            e.currentTarget.style.background = "#f5f5f5";
            e.currentTarget.style.boxShadow = "0 2px 8px rgba(0,0,0,0.1)";
          }
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.background = "white";
          e.currentTarget.style.boxShadow = "none";
        }}
      >
        {/* Google Logo */}
        <svg width="20" height="20" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
        {loading
          ? "Connecting..."
          : mode === "signin"
            ? "Sign in with Google"
            : "Sign up with Google"}
      </button>

      {devMessage && (
        <div
          style={{
            marginTop: "12px",
            padding: "12px",
            background: "rgba(34, 197, 94, 0.1)",
            border: "1px solid rgba(34, 197, 94, 0.3)",
            borderRadius: "8px",
            color: "#22c55e",
            fontSize: "13px",
            textAlign: "center",
          }}
        >
          {devMessage}
        </div>
      )}
    </div>
  );
}
