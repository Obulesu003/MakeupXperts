import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const pathname = req.nextUrl.pathname;
    const role = token?.role;

    // 1. Admin Routes
    if (pathname.startsWith("/admin")) {
      if (role !== "ADMIN") {
        // Redirect non-admins to their appropriate dashboard
        if (role === "ARTIST") return NextResponse.redirect(new URL("/dashboard", req.url));
        if (role === "CUSTOMER") return NextResponse.redirect(new URL("/customer/dashboard", req.url));
        return NextResponse.redirect(new URL("/", req.url));
      }
    }

    // 2. Artist Routes (including /dashboard which is the artist dashboard)
    // EXCLUDE public /artists route explicitly (though startsWith '/artist' matches '/artists', we want to allow '/artists')
    if ((pathname.startsWith("/artist") && !pathname.startsWith("/artists")) || pathname.startsWith("/dashboard")) {
      if (role !== "ARTIST") {
        if (role === "ADMIN") return NextResponse.redirect(new URL("/admin", req.url));
        if (role === "CUSTOMER") return NextResponse.redirect(new URL("/customer/dashboard", req.url));
        return NextResponse.redirect(new URL("/", req.url));
      }
    }

    // 3. Customer Routes
    if (pathname.startsWith("/customer") || pathname.startsWith("/book")) {
      if (role !== "CUSTOMER") {
        if (role === "ADMIN") return NextResponse.redirect(new URL("/admin", req.url));
        if (role === "ARTIST") return NextResponse.redirect(new URL("/dashboard", req.url));
        return NextResponse.redirect(new URL("/", req.url));
      }
    }

    // 4. Onboarding / Shared Protected Routes
    if (pathname.startsWith("/complete-profile")) {
       // Allow any authenticated user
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
    "/admin/:path*",
    "/artist/:path*",
    "/customer/:path*",
    "/dashboard/:path*",
    "/book/:path*",
    "/complete-profile/:path*",
    "/chat/:path*",
  ],
};
