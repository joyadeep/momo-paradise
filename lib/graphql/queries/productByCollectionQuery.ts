import { shopifyFetch } from "@/lib/shopifyFetch";
import { getCurrentRegion } from "@/lib/region";
import { Product } from "../types/productByCollectionTypes";
import { ShopifyProduct } from "../types/productTypes";
import { unwrapEdges } from "@/lib/unwrapEdges";

function mapProduct(node: ShopifyProduct): Product {
  return {
    id: node.id,
    title: node.title,
    handle: node.handle,
    tags: node.tags,
    collections: node.collections ? unwrapEdges(node.collections) : [],
    price: node.variants.edges[0]?.node.price ?? null,
    priceRange: node.priceRange ?? null,
    images: node.media.edges
      .map((edge) => edge.node.image)
      .filter((img): img is { url: string; altText: string | null } => !!img),
  };
}

type CollectionProductNode = ShopifyProduct & {
  productType?: string;
};

const PRODUCT_FIELDS = `
  id
  title
  handle
  description
  tags
  productType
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
`

const COLLECTION_QUERY = /* GraphQL */ `
  query getCollectionProducts($handle: String!, $first: Int!, $after: String, $country: CountryCode)
  @inContext(country: $country) {
    collection(handle: $handle) {
      products(first: $first, after: $after) {
        pageInfo {
          hasNextPage
          endCursor
        }
        edges {
          node {
            ${PRODUCT_FIELDS}
          }
        }
      }
    }
  }
`;

async function fetchProductsByCollection(
  handle: string,
  type?: string,
  first = 10
): Promise<Product[]> {
  const country = await getCurrentRegion();
  const normalizedType = type?.trim().toLowerCase();
  const pageSize = normalizedType ? 30 : first;
  const matched: Product[] = [];
  let after: string | undefined;
  let hasNextPage = true;

  while (hasNextPage && matched.length < first) {
    const data: {
      collection: {
        products: {
          pageInfo: { hasNextPage: boolean; endCursor: string | null };
          edges: Array<{ node: CollectionProductNode }>;
        };
      } | null;
    } = await shopifyFetch({
      query: COLLECTION_QUERY,
      variables: {
        handle,
        first: pageSize,
        after,
        country,
      },
    });

    if (!data.collection) {
      return [];
    }

    const nodes = unwrapEdges(data.collection.products);
    const filtered = normalizedType
      ? nodes.filter(
          (node) => node.productType?.trim().toLowerCase() === normalizedType
        )
      : nodes;

    for (const node of filtered) {
      matched.push(mapProduct(node));
      if (matched.length >= first) break;
    }

    if (!normalizedType) break;

    hasNextPage = data.collection.products.pageInfo.hasNextPage;
    after = data.collection.products.pageInfo.endCursor ?? undefined;
    if (!after) break;
  }

  return matched;
}


export function getNewProducts(){
    return fetchProductsByCollection("new");
}

export function getProductsByCollection(handle: string, type?: string) {
  return fetchProductsByCollection(handle, type);
}