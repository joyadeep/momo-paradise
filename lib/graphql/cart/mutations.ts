import { shopifyFetch } from "@/lib/shopifyFetch";
import type { Region } from "@/lib/regionConfig";
import { CART_FRAGMENT } from "./fragments";
import type { Cart, CartLine } from "./types";

type RawCart = Omit<Cart, "lines"> & {
  lines: { edges: Array<{ node: CartLine }> };
};

function mapCart(raw: RawCart): Cart {
  return {
    ...raw,
    lines: raw.lines.edges.map((edge) => edge.node),
  };
}

type UserError = { message: string };

function assertNoUserErrors(userErrors: UserError[] | undefined) {
  if (userErrors && userErrors.length > 0) {
    throw new Error(userErrors.map((e) => e.message).join(", "));
  }
}

export async function createCart(
  variantId: string,
  quantity = 1,
  country?: Region
): Promise<Cart> {
  const data = await shopifyFetch<{
    cartCreate: { cart: RawCart; userErrors: UserError[] };
  }>({
    query: /* GraphQL */ `
      ${CART_FRAGMENT}
      mutation createCart($lines: [CartLineInput!]!, $buyerIdentity: CartBuyerIdentityInput, $country: CountryCode)
      @inContext(country: $country) {
        cartCreate(input: { lines: $lines, buyerIdentity: $buyerIdentity }) {
          cart { ...CartFields }
          userErrors { message }
        }
      }
    `,
    variables: {
      lines: [{ merchandiseId: variantId, quantity }],
      buyerIdentity: country ? { countryCode: country } : undefined,
      country,
    },
  });

  assertNoUserErrors(data.cartCreate.userErrors);
  return mapCart(data.cartCreate.cart);
}

export async function updateCartBuyerIdentity(
  cartId: string,
  country: Region
): Promise<Cart> {
  const data = await shopifyFetch<{
    cartBuyerIdentityUpdate: { cart: RawCart; userErrors: UserError[] };
  }>({
    query: /* GraphQL */ `
      ${CART_FRAGMENT}
      mutation updateCartBuyerIdentity($cartId: ID!, $buyerIdentity: CartBuyerIdentityInput!, $country: CountryCode)
      @inContext(country: $country) {
        cartBuyerIdentityUpdate(cartId: $cartId, buyerIdentity: $buyerIdentity) {
          cart { ...CartFields }
          userErrors { message }
        }
      }
    `,
    variables: {
      cartId,
      buyerIdentity: { countryCode: country },
      country,
    },
  });

  assertNoUserErrors(data.cartBuyerIdentityUpdate.userErrors);
  return mapCart(data.cartBuyerIdentityUpdate.cart);
}

export async function addToCart(
  cartId: string,
  variantId: string,
  quantity = 1,
  country?: Region
): Promise<Cart> {
  const data = await shopifyFetch<{
    cartLinesAdd: { cart: RawCart; userErrors: UserError[] };
  }>({
    query: /* GraphQL */ `
      ${CART_FRAGMENT}
      mutation addToCart($cartId: ID!, $lines: [CartLineInput!]!, $country: CountryCode)
      @inContext(country: $country) {
        cartLinesAdd(cartId: $cartId, lines: $lines) {
          cart { ...CartFields }
          userErrors { message }
        }
      }
    `,
    variables: { cartId, lines: [{ merchandiseId: variantId, quantity }], country },
  });

  assertNoUserErrors(data.cartLinesAdd.userErrors);
  return mapCart(data.cartLinesAdd.cart);
}

// export async function updateCartLine(
//   cartId: string,
//   lineId: string,
//   quantity: number
// ): Promise<Cart> {
//   const data = await shopifyFetch<{ cartLinesUpdate: { cart: RawCart } }>({
//     query: /* GraphQL */ `
//       ${CART_FRAGMENT}
//       mutation updateCartLine($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
//         cartLinesUpdate(cartId: $cartId, lines: $lines) {
//           cart { ...CartFields }
//           userErrors { message }
//         }
//       }
//     `,
//     variables: { cartId, lines: [{ id: lineId, quantity }] },
//   });

//   return mapCart(data.cartLinesUpdate.cart);
// }
export async function updateCartLine(
  cartId: string,
  lineId: string,
  updates: { quantity?: number; merchandiseId?: string },
  country?: Region
): Promise<Cart> {
  const data = await shopifyFetch<{ cartLinesUpdate: { cart: RawCart; userErrors: Array<{ message: string }> } }>({
    query: /* GraphQL */ `
      ${CART_FRAGMENT}
      mutation updateCartLine($cartId: ID!, $lines: [CartLineUpdateInput!]!, $country: CountryCode)
      @inContext(country: $country) {
        cartLinesUpdate(cartId: $cartId, lines: $lines) {
          cart { ...CartFields }
          userErrors { message }
        }
      }
    `,
    variables: {
      cartId,
      lines: [{ id: lineId, ...updates }],
      country,
    },
  });

  assertNoUserErrors(data.cartLinesUpdate.userErrors);

  return mapCart(data.cartLinesUpdate.cart);
}

export async function removeCartLine(
  cartId: string,
  lineId: string,
  country?: Region
): Promise<Cart> {
  const data = await shopifyFetch<{
    cartLinesRemove: { cart: RawCart; userErrors: UserError[] };
  }>({
    query: /* GraphQL */ `
      ${CART_FRAGMENT}
      mutation removeCartLine($cartId: ID!, $lineIds: [ID!]!, $country: CountryCode)
      @inContext(country: $country) {
        cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
          cart { ...CartFields }
          userErrors { message }
        }
      }
    `,
    variables: { cartId, lineIds: [lineId], country },
  });

  assertNoUserErrors(data.cartLinesRemove.userErrors);
  return mapCart(data.cartLinesRemove.cart);
}