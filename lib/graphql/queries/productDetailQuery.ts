import { shopifyFetch } from "@/lib/shopifyFetch";
import { getCurrentRegion } from "@/lib/region";
import { unwrapEdges } from "@/lib/unwrapEdges";
import { ProductDetail, ShopifyProductDetail } from "../types/productDetailType";


function mapProductDetail(node: ShopifyProductDetail): ProductDetail {
  return {
    id: node.id,
    title: node.title,
    handle: node.handle,
    descriptionHtml: node.descriptionHtml,
    tags: node.tags,
    category: node.category,
    collections: node.collections ? unwrapEdges(node.collections) : [],
    price: node.variants.edges[0]?.node.price ?? null,
    variants: node.variants.edges.map((edge) => edge.node),
    images: node.media.edges
      .map((edge) => edge.node.image)
      .filter((img): img is { url: string; altText: string | null } => !!img),
  };
}

export async function getProductByHandle(handle: string): Promise<ProductDetail | null> {
  const country = await getCurrentRegion();
  const data = await shopifyFetch<{ productByHandle: ShopifyProductDetail | null }>({
    query: /* GraphQL */ `
      query getProduct($handle: String!, $country: CountryCode)
      @inContext(country: $country) {
        productByHandle(handle: $handle) {
          id
          title
          handle
          descriptionHtml
          tags
          category {
            id
            name
          }
          collections(first: 5) {
            edges {
              node {
                handle
                title
              }
            }
          }
          variants(first: 25) {
            edges {
              node {
                id
                title
                availableForSale
                price {
                  amount
                  currencyCode
                }
                selectedOptions {
                  name
                  value
                }
              }
            }
          }
          media(first: 10) {
            edges {
              node {
                id
                alt
                mediaContentType
                ... on MediaImage {
                  image {
                    url
                    altText
                  }
                }
              }
            }
          }
        }
      }
    `,
    variables: { handle, country },
  });

  if (!data.productByHandle) return null;

  return mapProductDetail(data.productByHandle);
}