import {
  clearOAuthCookies,
  getOAuthCookies,
  saveCustomerIdToken,
  saveCustomerProfile,
  saveCustomerTokens,
} from "@/lib/shopify/cookies";
import { decodeIdTokenClaims } from "@/lib/shopify/customer";
import { parseRegion, REGION_COOKIE, regionToSlug } from "@/lib/regionConfig";
import { NextRequest, NextResponse } from "next/server";



export async function GET(request: NextRequest) {
  const url = new URL(request.url);

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  if (!code || !state) {
    return NextResponse.json(
      { error: "Missing code or state" },
      { status: 400 },
    );
  }

  const oauth = await getOAuthCookies();

  if (!oauth.state || oauth.state !== state) {
    return NextResponse.json(
      { error: "Invalid state" },
      { status: 400 }
    );
  }

  if (!oauth.verifier) {
    return NextResponse.json(
      { error: "Missing PKCE verifier" },
      { status: 400 }
    );
  }

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: process.env.SHOPIFY_CUSTOMER_CLIENT_ID!,
    redirect_uri: process.env.SHOPIFY_CUSTOMER_REDIRECT_URI!,
    code,
    code_verifier: oauth.verifier,
  });

  const response = await fetch(
    process.env.SHOPIFY_CUSTOMER_TOKEN_ENDPOINT!,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",

        // Required by Shopify
        Origin: process.env.SHOPIFY_CUSTOMER_REDIRECT_URI!.replace(
          "/api/auth/callback",
          ""
        ),

        "User-Agent": "Next.js 16",
      },
      body,
    }
  );

  if (!response.ok) {
    const text = await response.text();

    return NextResponse.json(
      {
        status: response.status,
        error: text,
      },
      { status: 500 }
    );
  }

  const tokens = await response.json();

  await saveCustomerTokens({
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    expiresIn: tokens.expires_in,
  });

  const profileClaims = decodeIdTokenClaims(tokens.id_token);
  if (profileClaims) {
    await saveCustomerProfile(profileClaims);
  }
  if (tokens.id_token) {
    await saveCustomerIdToken(tokens.id_token);
  }

  await clearOAuthCookies();

  const regionSlug = regionToSlug(
    parseRegion(request.cookies.get(REGION_COOKIE)?.value)
  );
  const redirectPath = `/${regionSlug}`;

  const host = request.headers.get("x-forwarded-host");
  const proto = request.headers.get("x-forwarded-proto") ?? "https";

  if (host) {
    return NextResponse.redirect(new URL(redirectPath, `${proto}://${host}`));
  }

  // Fallback
  return NextResponse.redirect(new URL(redirectPath, process.env.APP_URL!));
}