import { cookies } from "next/headers";

const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax" as const,
  path: "/",
};

export async function saveOAuthCookies(data: {
  verifier: string;
  state: string;
  nonce: string;
}) {
  const cookieStore = await cookies();

  cookieStore.set("shopify_pkce_verifier", data.verifier, cookieOptions);

  cookieStore.set("shopify_oauth_state", data.state, cookieOptions);

  cookieStore.set("shopify_oauth_nonce", data.nonce, cookieOptions);
}

export async function getOAuthCookies() {
  const cookieStore = await cookies();

  return {
    verifier: cookieStore.get("shopify_pkce_verifier")?.value,
    state: cookieStore.get("shopify_oauth_state")?.value,
    nonce: cookieStore.get("shopify_oauth_nonce")?.value,
  };
}

export async function saveCustomerTokens(data: {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}) {
  const cookieStore = await cookies();

  cookieStore.set("customer_access_token", data.accessToken, {
    ...cookieOptions,
    maxAge: data.expiresIn,
  });

  cookieStore.set("customer_refresh_token", data.refreshToken, {
    ...cookieOptions,
    maxAge: 60 * 60 * 24 * 30,
  });
}

export interface CustomerProfileCookie {
  name: string | null;
  email: string | null;
  image: string | null;
}

export async function saveCustomerProfile(
  profile: CustomerProfileCookie,
  maxAge = 60 * 60 * 24 * 30
) {
  const cookieStore = await cookies();
  cookieStore.set("customer_profile", JSON.stringify(profile), {
    ...cookieOptions,
    maxAge,
  });
}

export async function getCustomerProfile(): Promise<CustomerProfileCookie | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("customer_profile")?.value;
  if (!raw) return null;

  try {
    return JSON.parse(raw) as CustomerProfileCookie;
  } catch {
    return null;
  }
}

export async function clearOAuthCookies() {
  const cookieStore = await cookies();

  cookieStore.delete("shopify_pkce_verifier");
  cookieStore.delete("shopify_oauth_state");
  cookieStore.delete("shopify_oauth_nonce");
}

export async function saveCustomerIdToken(idToken: string, maxAge = 60 * 60 * 24 * 30) {
  const cookieStore = await cookies();
  cookieStore.set("customer_id_token", idToken, {
    ...cookieOptions,
    maxAge,
  });
}

export async function getCustomerIdToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get("customer_id_token")?.value;
}

export async function clearCustomerSessionCookies() {
  const cookieStore = await cookies();

  cookieStore.delete("customer_access_token");
  cookieStore.delete("customer_refresh_token");
  cookieStore.delete("customer_profile");
  cookieStore.delete("customer_id_token");
}