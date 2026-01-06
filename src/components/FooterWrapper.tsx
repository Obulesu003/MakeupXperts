"use client";

import { usePathname } from "next/navigation";
import Footer from "./Footer";

export default function FooterWrapper() {
  const pathname = usePathname();

  // Routes where the footer should be hidden (Dashboards, Admin panels, etc.)
  const hideFooterRoutes = [
    "/dashboard",
    "/admin",
    "/customer/dashboard",
    "/customer/profile",
  ];

  const shouldHideFooter = hideFooterRoutes.some((route) =>
    pathname?.startsWith(route),
  );

  if (shouldHideFooter) {
    return null;
  }

  return <Footer />;
}
