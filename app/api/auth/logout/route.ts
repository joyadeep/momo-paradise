import { clearCustomerSessionCookies, getCustomerIdToken } from "@/lib/shopify/cookies";
import { NextRequest, NextResponse } from "next/server";

function getAppOrigin(request: NextRequest): string {
  const host = request.headers.get("x-forwarded-host");
  const proto = request.headers.get("x-forwarded-proto") ?? "https";

  if (host) {
    return `${proto}://${host}`;
  }

  return process.env.APP_URL || new URL(request.url).origin;
}

export async function GET(request: NextRequest) {
  const idToken = await getCustomerIdToken();
  await clearCustomerSessionCookies();

  const origin = getAppOrigin(request);
  const logoutEndpoint = process.env.SHOPIFY_CUSTOMER_LOGOUT_ENDPOINT;

  if (logoutEndpoint && idToken) {
    const params = new URLSearchParams({
      id_token_hint: idToken,
      post_logout_redirect_uri: origin,
    });
    return NextResponse.redirect(`${logoutEndpoint}?${params.toString()}`);
  }

  return NextResponse.redirect(new URL("/", origin));
}
