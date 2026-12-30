import { shopifyFetch } from "@/lib/shopifyFetch";
import { getCurrentRegion } from "@/lib/region";
import type { ShopifyProduct, Product } from "../types/productTypes";
import { unwrapEdges } from "@/lib/unwrapEdges";

const PRODUCT_FIELDS = /* GraphQL */ `
  id
  title
  handle
  tags
  category { id name }
  collections(first: 5) {
    edges { node { handle title } }
  }
  priceRange {
    minVariantPrice { amount currencyCode }
    maxVariantPrice { amount currencyCode }
  }
  variants(first: 1) {
    edges { node { id price { amount currencyCode } } }
  }
  media(first: 5) {
    edges {
      node {
        id
        alt
        mediaContentType
        ... on MediaImage { image { url altText } }
      }
    }
  }
`;

export type ProductsPageInfo = {
  hasNextPage: boolean;
  endCursor: string | null;
};

export type PaginatedProductsResult = {
  products: Product[];
  pageInfo: ProductsPageInfo;
};

function mapProduct(node: ShopifyProduct): Product {
  return {
    id: node.id,
    title: node.title,
    handle: node.handle,
    tags: node.tags,
    category: node.category,
    collections: node.collections ? unwrapEdges(node.collections) : [],
    price: node.variants.edges[0]?.node.price ?? null,
    priceRange: node.priceRange ?? null,
    images: node.media.edges
      .map((edge) => edge.node.image)
      .filter((img): img is { url: string; altText: string | null } => !!img),
  };
}

function buildProductTypeQuery(type?: string): string | undefined {
  const trimmedType = type?.trim();
  const escapedType = trimmedType?.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  return escapedType ? `product_type:"${escapedType}"` : undefined;
}

async function fetchProductsPage(
  query?: string,
  first = 12,
  after?: string | null
): Promise<PaginatedProductsResult> {
  const country = await getCurrentRegion();
  const data = await shopifyFetch<{
    products: {
      pageInfo: ProductsPageInfo;
      edges: Array<{ node: ShopifyProduct }>;
    };
  }>({
    query: /* GraphQL */ `
      query getProducts($first: Int!, $after: String, $query: String, $country: CountryCode)
      @inContext(country: $country) {
        products(first: $first, after: $after, query: $query) {
          pageInfo {
            hasNextPage
            endCursor
          }
          edges { node { ${PRODUCT_FIELDS} } }
        }
      }
    `,
    variables: {
      first,
      after: after ?? undefined,
      query,
      country,
    },
  });

  return {
    products: unwrapEdges(data.products).map(mapProduct),
    pageInfo: data.products.pageInfo,
  };
}

export async function getAllProducts(type?: string): Promise<Product[]> {
  const { products } = await fetchProductsPage(buildProductTypeQuery(type));
  return products;
}

export function getAllProductsPage(options?: {
  type?: string;
  first?: number;
  after?: string | null;
}): Promise<PaginatedProductsResult> {
  return fetchProductsPage(
    buildProductTypeQuery(options?.type),
    options?.first ?? 12,
    options?.after
  );
}
