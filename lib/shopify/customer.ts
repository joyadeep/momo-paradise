import { cookies } from "next/headers";
import { getCustomerProfile } from "./cookies";

export interface HeaderCustomer {
  id?: string;
  name: string;
  email?: string | null;
  image?: string | null;
}

interface IdTokenClaims {
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  email?: string;
}

interface ShopifyCustomerGraphQLResponse {
  data?: {
    customer?: {
      id?: string;
      firstName?: string | null;
      lastName?: string | null;
      displayName?: string | null;
      emailAddress?: {
        emailAddress?: string | null;
      } | null;
    } | null;
  };
  errors?: Array<{ message: string }>;
}

/**
 * Decodes the payload of a JWT (e.g. OIDC id_token) without verifying signature.
 * Safe to use for tokens received directly from the trusted token endpoint over HTTPS.
 */
export function decodeIdTokenClaims(idToken?: string): {
  name: string | null;
  email: string | null;
  image: string | null;
} | null {
  if (!idToken) return null;

  try {
    const parts = idToken.split(".");
    if (parts.length < 2) return null;

    const payloadJson = Buffer.from(parts[1], "base64url").toString("utf8");
    const claims = JSON.parse(payloadJson) as IdTokenClaims;

    const fullName =
      claims.name?.trim() ||
      [claims.given_name, claims.family_name].filter(Boolean).join(" ").trim() ||
      null;

    return {
      name: fullName,
      email: claims.email?.trim() || null,
      image: claims.picture?.trim() || null,
    };
  } catch {
    return null;
  }
}

async function getCustomerApiGraphqlEndpoint(): Promise<string | null> {
  const domain = process.env.SHOPIFY_STORE_DOMAIN;
  if (!domain) return null;

  try {
    const res = await fetch(`https://${domain}/.well-known/customer-account-api`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as { graphql_api?: string };
    return data.graphql_api ?? null;
  } catch {
    return null;
  }
}

async function fetchCustomerFromShopify(accessToken: string) {
  const endpoint = await getCustomerApiGraphqlEndpoint();
  if (!endpoint) return null;

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: accessToken,
      },
      body: JSON.stringify({
        query: `
          query GetCustomerHeader {
            customer {
              id
              firstName
              lastName
              displayName
              emailAddress {
                emailAddress
              }
            }
          }
        `,
      }),
      cache: "no-store",
    });

    if (!res.ok) return null;

    const json = (await res.json()) as ShopifyCustomerGraphQLResponse;
    if (json.errors?.length) return null;

    return json.data?.customer ?? null;
  } catch {
    return null;
  }
}

function cleanDisplayName(value?: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  // Shopify masks displayName with bullet characters when protected fields are unavailable
  if (!trimmed || /^[•*]+$/.test(trimmed)) return null;
  return trimmed;
}

export async function getCurrentCustomer(): Promise<HeaderCustomer | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("customer_access_token")?.value;

  if (!accessToken) {
    return null;
  }

  const [shopifyCustomer, profileCookie] = await Promise.all([
    fetchCustomerFromShopify(accessToken),
    getCustomerProfile(),
  ]);

  const fullName = [shopifyCustomer?.firstName, shopifyCustomer?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  const email =
    shopifyCustomer?.emailAddress?.emailAddress ?? profileCookie?.email ?? null;

  const name =
    fullName ||
    cleanDisplayName(shopifyCustomer?.displayName) ||
    profileCookie?.name ||
    email ||
    "Account";

  return {
    id: shopifyCustomer?.id,
    name,
    email,
    image: profileCookie?.image ?? null,
  };
}
