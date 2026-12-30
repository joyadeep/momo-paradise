import { NextRequest, NextResponse } from "next/server";
import {
  detectRegionFromHeaders,
  extractRegionFromPathname,
  isValidRegion,
  parseRegion,
  REGION_COOKIE,
  REGION_HEADER,
  regionToSlug,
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

  if (extracted) {
    const { region, slug, restPathname } = extracted;

    // Normalize uppercase prefix (e.g. /FR/collection -> /fr/collection)
    if (!pathname.startsWith(`/${slug}`)) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname =
        restPathname === "/" ? `/${slug}` : `/${slug}${restPathname}`;
      const response = NextResponse.redirect(redirectUrl);
      setRegionCookie(response, region);
      return response;
    }

    // Protect /{region}/account/*
    const isProtected = PROTECTED_PATHS.some((path) =>
      restPathname.startsWith(path)
    );
    if (isProtected && !hasAuthSession(request)) {
      const loginUrl = new URL("/api/auth/login", request.url);
      const response = NextResponse.redirect(loginUrl);
      setRegionCookie(response, region);
      return response;
    }

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(REGION_HEADER, region);

    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    setRegionCookie(response, region);
    return response;
  }

  // Unprefixed path: protect /account/* immediately before redirecting
  const isProtected = PROTECTED_PATHS.some((path) => pathname.startsWith(path));
  if (isProtected && !hasAuthSession(request)) {
    return NextResponse.redirect(new URL("/api/auth/login", request.url));
  }

  // Only redirect GET page requests to add region prefix
  if (request.method !== "GET") {
    return NextResponse.next();
  }

  const cookieRegion = request.cookies.get(REGION_COOKIE)?.value;
  const queryRegion = request.nextUrl.searchParams.get("region");

  let targetRegion: Region;
  if (isValidRegion(queryRegion)) {
    targetRegion = parseRegion(queryRegion);
  } else if (isValidRegion(cookieRegion)) {
    targetRegion = parseRegion(cookieRegion);
  } else {
    targetRegion = detectRegionFromHeaders(request.headers);
  }

  const slug = regionToSlug(targetRegion);
  const redirectUrl = request.nextUrl.clone();
  redirectUrl.pathname = pathname === "/" ? `/${slug}` : `/${slug}${pathname}`;
  redirectUrl.searchParams.delete("region");

  const response = NextResponse.redirect(redirectUrl);
  setRegionCookie(response, targetRegion);
  return response;
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|images|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|map|woff2?)$).*)",
  ],
};
