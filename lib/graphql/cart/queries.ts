import { shopifyFetch } from "@/lib/shopifyFetch";
import type { Region } from "@/lib/regionConfig";
import { CART_FRAGMENT } from "./fragments";
import type { Cart, CartLine } from "./types";

export async function getCart(cartId: string, country?: Region): Promise<Cart | null> {
  const data = await shopifyFetch<{
    cart: (Omit<Cart, "lines"> & { lines: { edges: Array<{ node: CartLine }> } }) | null;
  }>({
    query: /* GraphQL */ `
      ${CART_FRAGMENT}
      query getCart($cartId: ID!, $country: CountryCode)
      @inContext(country: $country) {
        cart(id: $cartId) {
          ...CartFields
        }
      }
    `,
    variables: { cartId, country },
  });

  if (!data.cart) return null;

  return {
    ...data.cart,
    lines: data.cart.lines.edges.map((edge) => edge.node),
  };
}

/** Checks whether a Shopify product variant is currently available for sale. */
export async function isVariantAvailable(variantId: string): Promise<boolean> {
  const data = await shopifyFetch<{
    node: { availableForSale?: boolean } | null;
  }>({
    query: /* GraphQL */ `
      query getVariantAvailability($id: ID!) {
        node(id: $id) {
          ... on ProductVariant {
            availableForSale
          }
        }
      }
    `,
    variables: { id: variantId },
  });

  return Boolean(data.node?.availableForSale);
}