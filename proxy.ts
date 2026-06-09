import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";
import type { NextRequestWithAuth } from "next-auth/middleware";

/**
 * Routes that require ADMIN role. Non-admin authenticated users get a 403.
 * Unauthenticated users are redirected to /login by withAuth.
 */
const ADMIN_ONLY_ROUTES = ["/organization", "/finance"];

export default withAuth(
  function middleware(req: NextRequestWithAuth) {
    const { pathname } = req.nextUrl;
    const token = req.nextauth.token;

    const isAdminRoute = ADMIN_ONLY_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`)
    );

    if (isAdminRoute) {
      const role = (token?.role as string | undefined)?.toLowerCase();
      if (role !== "admin") {
        return new NextResponse(JSON.stringify({ error: "Forbidden: admin access required" }), {
          status: 403,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    return NextResponse.next();
  },
  {
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: [
    "/((?!api/auth|login|signup|forgot-password|reset-password|_next/static|_next/image|favicon.ico).+)",
  ],
};
