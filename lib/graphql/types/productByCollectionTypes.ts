import type { PriceRange } from "@/lib/formatMoney";
import type { ProductCollectionRef } from "./productTypes";

export type Product = {
  id: string;
  title: string;
  handle: string;
  tags: string[];
  collections?: ProductCollectionRef[];
  price: { amount: string; currencyCode: string } | null;
  priceRange?: PriceRange | null;
  images: Array<{ url: string; altText: string | null }>;
};

export type Category = {
  id: string;
  title: string;
  handle: string;
  description: string;
  products: Product[];
};