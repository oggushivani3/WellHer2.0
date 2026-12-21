import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/complete-profile",
  "/nutritech",
  "/femtech",
  "/mentalwellbeing",
];

/**
 * Optimistic Next.js 16 route protection proxy.
 * Checks for an Auth.js session cookie before loading private pages.
 * NOTE: Real cryptographic session verification is always enforced server-side
 * in protected pages (`await auth()`) and API routes (`requireAuthSession()`).
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (!isProtected) {
    return NextResponse.next();
  }

  const hasSessionCookie =
    request.cookies.has("authjs.session-token") ||
    request.cookies.has("__Secure-authjs.session-token");

  if (!hasSessionCookie) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/complete-profile/:path*",
    "/nutritech/:path*",
    "/femtech/:path*",
    "/mentalwellbeing/:path*",
  ],
};
