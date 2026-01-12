import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // 1. Admin Route Protection
    if (path.startsWith("/admin")) {
      if (!token || token.role !== "ADMIN") {
        return NextResponse.redirect(new URL("/login", req.url));
      }
    }

    // 2. Artist Route Protection (Dashboard and specific pages)
    // Note: /artists is public (search), but /artist/... (singular) is private usually?
    // Let's check the structure. /artists is public search. /artist/dashboard seems to be the private one? 
    // Actually the dashboard is at /dashboard.
    // But there are routes like /artist/profile/edit -> strict artist only.
    if (path.startsWith("/artist/") && !path.startsWith("/artists")) {
       if (!token || token.role !== "ARTIST") {
         // If they are a user but not an artist, maybe redirect to complete profile or home?
         return NextResponse.redirect(new URL("/complete-profile/artist", req.url));
       }
    }

    // 3. Customer Dashboard Protection
    if (path.startsWith("/customer/")) {
       if (!token) {
         return NextResponse.redirect(new URL("/login", req.url));
       }
    }
    
    // 4. General Dashboard Protection
    if (path.startsWith("/dashboard")) {
        if (!token) return NextResponse.redirect(new URL("/login", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/customer/:path*",
    "/artist/:path*", // Matches /artist/profile/edit but NOT /artists (plural) if we are careful with partial matches?
    // Wait, /artist/:path* will NOT match /artists if the segment is distinct.
    // However, if we have /artists/manage... 
    // Let's explicitly exclude public routes in the matcher or handle logic carefully.
    // Pattern "/artist/:path*" matches /artist/foo but NOT /artists/foo
  ],
};
