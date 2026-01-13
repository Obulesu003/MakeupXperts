import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export default async function middleware(req: NextRequest) {
  const token = await getToken({ req });
  const path = req.nextUrl.pathname;

  // 1. Admin Route Protection
  if (path.startsWith("/admin")) {
    if (!token || token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  // 2. Artist Route Protection
  if (path.startsWith("/artist/") && !path.startsWith("/artists")) {
     if (!token || token.role !== "ARTIST") {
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
}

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
