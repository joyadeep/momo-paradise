import { cookies } from "next/headers";
import { getCustomerProfile } from "./cookies";

export interface HeaderCustomer {
  id?: string;
  name: string;
  email?: string | null;
  image?: string | null;
}

export interface CustomerAddress {
  id: string;
  formatted: string[];
  address1?: string | null;
  address2?: string | null;
  city?: string | null;
  zoneCode?: string | null;
  zip?: string | null;
  country?: string | null;
}

export interface CustomerDetails extends HeaderCustomer {
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  phoneNumber: string | null;
  defaultAddress: CustomerAddress | null;
  addresses: CustomerAddress[];
}

export interface CustomerOrderLineItem {
  id: string;
  title: string;
  quantity: number;
  variantTitle?: string | null;
  totalPrice?: {
    amount: string;
    currencyCode: string;
  } | null;
}

export interface CustomerOrder {
  id: string;
  name: string;
  processedAt: string;
  financialStatus: string;
  fulfillmentStatus: string;
  totalPrice: {
    amount: string;
    currencyCode: string;
  };
  statusPageUrl?: string | null;
  lineItems: CustomerOrderLineItem[];
}

interface IdTokenClaims {
  name?: string;
  given_name?: string;
  family_name?: string;
  picture?: string;
  email?: string;
}

interface ShopifyCustomerNode {
  id?: string;
  firstName?: string | null;
  lastName?: string | null;
  displayName?: string | null;
  emailAddress?: {
    emailAddress?: string | null;
  } | null;
  phoneNumber?: {
    phoneNumber?: string | null;
  } | null;
  defaultAddress?: CustomerAddress | null;
  addresses?: {
    nodes?: CustomerAddress[];
  } | null;
}

interface ShopifyOrdersNode {
  id: string;
  name: string;
  processedAt: string;
  financialStatus: string;
  fulfillmentStatus: string;
  totalPrice: {
    amount: string;
    currencyCode: string;
  };
  statusPageUrl?: string | null;
  lineItems?: {
    nodes?: CustomerOrderLineItem[];
  } | null;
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

export async function getCustomerApiGraphqlEndpoint(): Promise<string | null> {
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

export async function customerAccountFetch<TData>(
  accessToken: string,
  query: string,
  variables?: Record<string, unknown>
): Promise<{ data: TData | null; error: string | null }> {
  const endpoint = await getCustomerApiGraphqlEndpoint();
  if (!endpoint) {
    return { data: null, error: "Customer API endpoint unavailable." };
  }

  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: accessToken,
      },
      body: JSON.stringify({ query, variables }),
      cache: "no-store",
    });

    if (!res.ok) {
      return { data: null, error: `Request failed (${res.status}).` };
    }

    const json = (await res.json()) as {
      data?: TData;
      errors?: Array<{ message: string }>;
    };

    if (json.errors?.length) {
      return {
        data: json.data ?? null,
        error: json.errors.map((e) => e.message).join(", "),
      };
    }

    return { data: json.data ?? null, error: null };
  } catch {
    return { data: null, error: "Unable to reach Shopify Customer API." };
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

  const [{ data }, profileCookie] = await Promise.all([
    customerAccountFetch<{ customer?: ShopifyCustomerNode | null }>(
      accessToken,
      `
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
      `
    ),
    getCustomerProfile(),
  ]);

  const shopifyCustomer = data?.customer ?? null;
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

export async function getCustomerDetails(): Promise<CustomerDetails | null> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("customer_access_token")?.value;

  if (!accessToken) {
    return null;
  }

  const [{ data }, profileCookie] = await Promise.all([
    customerAccountFetch<{ customer?: ShopifyCustomerNode | null }>(
      accessToken,
      `
        query GetCustomerProfileDetails {
          customer {
            id
            firstName
            lastName
            displayName
            emailAddress {
              emailAddress
            }
            phoneNumber {
              phoneNumber
            }
            defaultAddress {
              id
              formatted
              address1
              address2
              city
              zoneCode
              zip
              country
            }
            addresses(first: 10) {
              nodes {
                id
                formatted
                address1
                address2
                city
                zoneCode
                zip
                country
              }
            }
          }
        }
      `
    ),
    getCustomerProfile(),
  ]);

  const shopifyCustomer = data?.customer ?? null;
  const fullName = [shopifyCustomer?.firstName, shopifyCustomer?.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  const email =
    shopifyCustomer?.emailAddress?.emailAddress ?? profileCookie?.email ?? null;

  const displayName = cleanDisplayName(shopifyCustomer?.displayName);
  const name = fullName || displayName || profileCookie?.name || email || "Account";

  return {
    id: shopifyCustomer?.id,
    name,
    firstName: shopifyCustomer?.firstName ?? null,
    lastName: shopifyCustomer?.lastName ?? null,
    displayName,
    email,
    phoneNumber: shopifyCustomer?.phoneNumber?.phoneNumber ?? null,
    image: profileCookie?.image ?? null,
    defaultAddress: shopifyCustomer?.defaultAddress ?? null,
    addresses: shopifyCustomer?.addresses?.nodes ?? [],
  };
}

export async function getCustomerOrders(): Promise<{
  orders: CustomerOrder[];
  error: string | null;
}> {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("customer_access_token")?.value;

  if (!accessToken) {
    return { orders: [], error: "Not authenticated." };
  }

  const { data, error } = await customerAccountFetch<{
    customer?: {
      orders?: {
        nodes?: ShopifyOrdersNode[];
      } | null;
    } | null;
  }>(
    accessToken,
    `
      query GetCustomerOrders {
        customer {
          orders(first: 20, sortKey: PROCESSED_AT, reverse: true) {
            nodes {
              id
              name
              processedAt
              financialStatus
              fulfillmentStatus
              statusPageUrl
              totalPrice {
                amount
                currencyCode
              }
              lineItems(first: 20) {
                nodes {
                  id
                  title
                  quantity
                  variantTitle
                  totalPrice {
                    amount
                    currencyCode
                  }
                }
              }
            }
          }
        }
      }
    `
  );

  const nodes = data?.customer?.orders?.nodes ?? [];
  const orders: CustomerOrder[] = nodes.map((order) => ({
    id: order.id,
    name: order.name,
    processedAt: order.processedAt,
    financialStatus: order.financialStatus,
    fulfillmentStatus: order.fulfillmentStatus,
    statusPageUrl: order.statusPageUrl ?? null,
    totalPrice: order.totalPrice,
    lineItems: order.lineItems?.nodes ?? [],
  }));

  return { orders, error };
}
