"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";

interface PageWrapperProps {
  children: ReactNode;
}

export default function PageWrapper({ children }: PageWrapperProps) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  
  // Routes that manage their own layout/padding (Auth, Dashboards, Map views)
  const isFullLayout = 
    pathname?.startsWith("/login") || 
    pathname?.startsWith("/register") || 
    pathname?.startsWith("/forgot-password") ||
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/customer");

  // Determine standard padding
  // We use CSS variables for consistency, but apply them inline for the dynamic logic
  // Top padding is only needed for standard content pages to avoid header overlap
  const shouldApplyPadding = !isHomePage && !isFullLayout;

  return (
    <main 
      style={{ 
        paddingTop: shouldApplyPadding ? "var(--header-height-desktop)" : "0",
        minHeight: "100vh", 
        position: "relative" 
      }}
      className={shouldApplyPadding ? "standard-layout" : "full-layout"}
    >
      {children}
    </main>
  );
}
