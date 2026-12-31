import { NextRequest, NextResponse } from "next/server";
import {
  detectRegionFromHeaders,
  extractRegionFromPathname,
  isValidRegion,
  parseRegion,
  REGION_COOKIE,
  REGION_HEADER,
  type Region,
} from "@/lib/regionConfig";

const PROTECTED_PATHS = ["/account"];
const REGION_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function setRegionCookie(response: NextResponse, region: Region) {
  response.cookies.set(REGION_COOKIE, region, {
    path: "/",
    sameSite: "lax",
    maxAge: REGION_COOKIE_MAX_AGE,
  });
}

function hasAuthSession(request: NextRequest): boolean {
  return (
    request.cookies.has("customer_access_token") ||
    request.cookies.has("customer_refresh_token")
  );
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const extracted = extractRegionFromPathname(pathname);

  // Strip legacy /{region} prefix if someone visits an old URL
  if (extracted && request.method === "GET") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = extracted.restPathname;
    const response = NextResponse.redirect(redirectUrl);
    setRegionCookie(response, extracted.region);
    return response;
  }

  // Protect /account/*
  const isProtected = PROTECTED_PATHS.some((path) => pathname.startsWith(path));
  if (isProtected && !hasAuthSession(request)) {
    return NextResponse.redirect(new URL("/api/auth/login", request.url));
  }

  const cookieRegion = request.cookies.get(REGION_COOKIE)?.value;
  const hasValidCookie = isValidRegion(cookieRegion);
  const targetRegion: Region = hasValidCookie
    ? parseRegion(cookieRegion)
    : detectRegionFromHeaders(request.headers);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(REGION_HEADER, targetRegion);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  if (!hasValidCookie || cookieRegion !== targetRegion) {
    setRegionCookie(response, targetRegion);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|images|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|woff2?)$).*)",
  ],
};
