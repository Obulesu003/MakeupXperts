import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req });
  const isAuth = !!token;
  const { pathname } = req.nextUrl;
  
  // Define paths
  const isAuthPage = pathname.startsWith('/login') || pathname.startsWith('/register');
  const isProtectedPath = pathname.startsWith('/customer') || 
                         pathname.startsWith('/dashboard') || 
                         pathname.startsWith('/admin');

  // Case 1: Logged-in user tries to access guest pages (login/register)
  if (isAuth && isAuthPage) {
    // Redirect to role-specific dashboard
    if (token?.role === 'ADMIN') {
      return NextResponse.redirect(new URL('/admin', req.url));
    }
    if (token?.role === 'ARTIST') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
    // Default to customer dashboard
    return NextResponse.redirect(new URL('/customer/dashboard', req.url));
  }

  // Case 2: Guest user tries to access protected pages
  if (!isAuth && isProtectedPath) {
    let from = pathname;
    if (req.nextUrl.search) {
      from += req.nextUrl.search;
    }
    return NextResponse.redirect(
      new URL(`/login?from=${encodeURIComponent(from)}`, req.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|logo.png|.*\\.(?:svg|jpg|jpeg|gif|png|webp)$).*)',
  ],
};
