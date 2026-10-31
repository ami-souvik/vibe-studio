import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Routes that require authenticated session.
 * Unauthenticated users are redirected to /login with callbackUrl.
 */
const PUBLIC_PATHS = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/api/auth",
  "/favicon.ico",
];

export default function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow public paths and Next.js internal static assets
  const isPublic =
    pathname === "/" ||
    PUBLIC_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`)) ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static");

  if (isPublic) {
    return NextResponse.next();
  }

  // Check for Better Auth session token cookie
  const sessionCookie =
    req.cookies.get("better-auth.session_token")?.value ||
    req.cookies.get("__Secure-better-auth.session_token")?.value;

  if (!sessionCookie) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api/auth|login|signup|forgot-password|reset-password|_next/static|_next/image|favicon.ico).+)",
  ],
};
