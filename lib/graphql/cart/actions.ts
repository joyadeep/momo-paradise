"use server";

import { cookies } from "next/headers";
import { getCurrentRegion } from "@/lib/region";
import {
  createCart,
  addToCart,
  removeCartLine,
  updateCartLine,
  updateCartBuyerIdentity,
} from "./mutations";
import { getCart, isVariantAvailable } from "./queries";
import { revalidatePath } from "next/cache";

const CART_COOKIE = "cartId";

async function ensureVariantAvailable(variantId: string) {
  if (!variantId || !(await isVariantAvailable(variantId))) {
    throw new Error("This item is sold out.");
  }
}

export async function addItemToCart(variantId: string, quantity = 1) {
  await ensureVariantAvailable(variantId);
  const [cookieStore, country] = await Promise.all([cookies(), getCurrentRegion()]);
  const existingCartId = cookieStore.get(CART_COOKIE)?.value;

  if (existingCartId) {
    // make sure the cart still exists (carts can expire after ~10 weeks of inactivity)
    const existing = await getCart(existingCartId, country);
    if (existing) {
      const cart = await addToCart(existingCartId, variantId, quantity, country);
      revalidatePath("/")
      return cart;
    }
  }

  const cart = await createCart(variantId, quantity, country);
  cookieStore.set(CART_COOKIE, cart.id, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
  revalidatePath("/")
  return cart;
}

export async function getCurrentCart() {
  const [cookieStore, country] = await Promise.all([cookies(), getCurrentRegion()]);
  const cartId = cookieStore.get(CART_COOKIE)?.value;
  if (!cartId) return null;
  const cart = await getCart(cartId, country);
  if (!cart) return null;

  const expectedCurrency = country === "NP" ? "NPR" : "EUR";
  if (cart.cost?.totalAmount?.currencyCode && cart.cost.totalAmount.currencyCode !== expectedCurrency) {
    try {
      return await updateCartBuyerIdentity(cartId, country);
    } catch {
      return cart;
    }
  }
  return cart;
}

export async function updateQuantity(lineId: string, quantity: number) {
  const [cookieStore, country] = await Promise.all([cookies(), getCurrentRegion()]);
  const cartId = cookieStore.get(CART_COOKIE)?.value;
  if (!cartId) throw new Error("No active cart");

  if (quantity <= 0) {
    revalidatePath("/");
    return removeCartLine(cartId, lineId, country);
  }
  const result = await updateCartLine(cartId, lineId, { quantity }, country);
  revalidatePath("/");
  return result;
}

export async function updateVariant(lineId: string, merchandiseId: string) {
  await ensureVariantAvailable(merchandiseId);
  const [cookieStore, country] = await Promise.all([cookies(), getCurrentRegion()]);
  const cartId = cookieStore.get(CART_COOKIE)?.value;
  if (!cartId) throw new Error("No active cart");

  return updateCartLine(cartId, lineId, { merchandiseId }, country);
}

export async function removeItem(lineId: string) {
  const [cookieStore, country] = await Promise.all([cookies(), getCurrentRegion()]);
  const cartId = cookieStore.get(CART_COOKIE)?.value;
  if (!cartId) throw new Error("No active cart");

  const result = removeCartLine(cartId, lineId, country);
  revalidatePath("/");
  return result;
}