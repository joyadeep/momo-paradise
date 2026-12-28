import type { PriceRange } from "@/lib/formatMoney";

export type ProductCollectionRef = {
  handle: string;
  title: string;
};

export type ShopifyProduct = {
  id: string;
  title: string;
  handle: string;
  tags: string[];
  category: { id: string; name: string } | null;
  collections?: { edges: Array<{ node: ProductCollectionRef }> };
  priceRange?: PriceRange | null;
  variants: { edges: Array<{ node: { id: string; price: { amount: string; currencyCode: string } } }> };
  media: { edges: Array<{ node: { id: string; alt: string | null; mediaContentType: string; image?: { url: string; altText: string | null } } }> };
};

export type Product = {
  id: string;
  title: string;
  handle: string;
  tags: string[];
  category: { id: string; name: string } | null;
  collections?: ProductCollectionRef[];
  price: { amount: string; currencyCode: string } | null;
  priceRange?: PriceRange | null;
  images: Array<{ url: string; altText: string | null }>;
};