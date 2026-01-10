"use client";

import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

interface PageWrapperProps {
  children: ReactNode;
}

export default function PageWrapper({ children }: PageWrapperProps) {
  const pathname = usePathname();
  const isHomePage = pathname === "/";
  
  // Routes that manage their own layout/padding (Auth pages only)
  const isFullLayout = 
    pathname?.startsWith("/login") || 
    pathname?.startsWith("/register") || 
    pathname?.startsWith("/forgot-password");

  // Determine standard padding
  // We use CSS variables for consistency, but apply them inline for the dynamic logic
  // Top padding is only needed for standard content pages to avoid header overlap
  const shouldApplyPadding = !isHomePage && !isFullLayout;

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ 
          duration: 0.3,
          ease: [0.25, 0.1, 0.25, 1] 
        }}
        style={{ 
          paddingTop: shouldApplyPadding ? "var(--header-height-desktop)" : "0",
          minHeight: "100vh", 
          position: "relative" 
        }}
        className={shouldApplyPadding ? "standard-layout" : "full-layout"}
      >
        {children}
      </motion.main>
    </AnimatePresence>
  );
}
