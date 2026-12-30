"use server";

import {
  getAllProductsPage,
  type PaginatedProductsResult,
} from "@/lib/graphql/queries/productQueries";

export async function loadMoreCollectionProducts(params: {
  type?: string;
  after: string | null;
}): Promise<PaginatedProductsResult> {
  return getAllProductsPage({
    type: params.type,
    first: 12,
    after: params.after,
  });
}
