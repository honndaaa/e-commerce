import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { getToken, type JWT } from "next-auth/jwt";
import { withAuth, type NextRequestWithAuth } from "next-auth/middleware";

const AUTH_ROUTES = ["/login", "/register", "/forgot-password"];

function hasValidToken(token: JWT | null): boolean {
  if (!token?.accessToken || token?.tokenInvalid) {
    return false;
  }
  if (
    typeof token.accessTokenExp === "number" &&
    Date.now() >= token.accessTokenExp * 1000
  ) {
    return false;
  }
  return true;
}

const authMiddleware = withAuth({
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized: ({ token }) => hasValidToken(token),
  },
});

export async function middleware(request: NextRequest, event: NextFetchEvent) {
  const { pathname, searchParams } = request.nextUrl;

  if (
    AUTH_ROUTES.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    )
  ) {
    if (pathname === "/login" && searchParams.get("sessionExpired") === "1") {
      return NextResponse.next();
    }

    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });
    if (hasValidToken(token)) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  return authMiddleware(request as NextRequestWithAuth, event);
}

export const config = {
  matcher: [
    "/cart/:path*",
    "/wishlist/:path*",
    "/checkout/:path*",
    "/orders/:path*",
    "/profile/:path*",
    "/login",
    "/register",
    "/forgot-password",
  ],
};
