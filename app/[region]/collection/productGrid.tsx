"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ProductBadges } from "@/components/productBadges";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPriceRange, type PriceRange } from "@/lib/formatMoney";
import type { ProductsPageInfo } from "@/lib/graphql/queries/productQueries";
import { ShoppingBag } from "lucide-react";
import Image from "next/image";
import { RegionLink } from "@/components/regionLink";
import { loadMoreCollectionProducts } from "./actions";

export type ProductCardItem = {
  id: string;
  title: string;
  handle: string;
  tags: string[];
  collections?: Array<{ handle: string; title: string }>;
  price: { amount: string; currencyCode: string } | null;
  priceRange?: PriceRange | null;
  images: Array<{ url: string; altText: string | null }>;
};

interface ProductGridProps {
  products: ProductCardItem[];
  selectedType?: string;
  initialPageInfo?: ProductsPageInfo;
  enableAutoPagination?: boolean;
}

/** Renders the collection product grid with optional bottom-scroll auto pagination. */
const ProductGrid = ({
  products,
  selectedType,
  initialPageInfo,
  enableAutoPagination = false,
}: ProductGridProps) => {
  const [items, setItems] = useState<ProductCardItem[]>(products);
  const [pageInfo, setPageInfo] = useState<ProductsPageInfo>(
    initialPageInfo ?? { hasNextPage: false, endCursor: null }
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);

  const loadNextPage = useCallback(async () => {
    if (
      !enableAutoPagination ||
      loadingRef.current ||
      !pageInfo.hasNextPage ||
      !pageInfo.endCursor
    ) {
      return;
    }

    loadingRef.current = true;
    setIsLoading(true);
    setError(null);

    try {
      const next = await loadMoreCollectionProducts({
        type: selectedType,
        after: pageInfo.endCursor,
      });

      setItems((prev) => {
        const existingIds = new Set(prev.map((p) => p.id));
        const uniqueNew = next.products.filter((p) => !existingIds.has(p.id));
        return [...prev, ...uniqueNew];
      });
      setPageInfo(next.pageInfo);
    } catch {
      setError("Failed to load more products.");
    } finally {
      loadingRef.current = false;
      setIsLoading(false);
    }
  }, [enableAutoPagination, pageInfo.endCursor, pageInfo.hasNextPage, selectedType]);

  useEffect(() => {
    if (!enableAutoPagination || !pageInfo.hasNextPage || error) {
      return;
    }

    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadNextPage();
        }
      },
      { rootMargin: "200px 0px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [enableAutoPagination, error, loadNextPage, pageInfo.hasNextPage]);

  if (!items.length) {
    return (
      <div className="text-green-800 flex flex-col items-center justify-center gap-2">
        <ShoppingBag size={48} className="text-center" strokeWidth={1.5} />
        <p>No products found{selectedType ? ` for "${selectedType}"` : ""}.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {items.map((product) => {
          const image = product.images[0];
          const priceLabel = formatPriceRange(product.priceRange, product.price);

          return (
            <RegionLink href={`/product/${product.handle}`} key={product.id}>
              <Card className="bg-transparent border-0 shadow-none ring-0 p-0">
                <CardContent className="p-0 m-0">
                  <div className="relative aspect-3/4 w-full overflow-hidden rounded-lg">
                    <ProductBadges product={product} />
                    {image && (
                      <Image
                        src={image.url}
                        alt={image.altText ?? product.title}
                        fill
                        className="object-cover rounded-lg"
                      />
                    )}
                  </div>
                  <h3 className="text-green-800 mt-4 mb-1">{product.title}</h3>
                  {priceLabel && <h5 className="text-green-800">{priceLabel}</h5>}
                </CardContent>
              </Card>
            </RegionLink>
          );
        })}

        {isLoading &&
          Array.from({ length: 4 }).map((_, index) => (
            <div key={`skeleton-${index}`} className="space-y-3">
              <Skeleton className="aspect-3/4 w-full rounded-lg" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          ))}
      </div>

      {error && (
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadNextPage()}
          >
            Try again
          </Button>
        </div>
      )}

      {enableAutoPagination && pageInfo.hasNextPage && (
        <div ref={sentinelRef} aria-hidden="true" className="h-4 w-full" />
      )}
    </div>
  );
};

export default ProductGrid;
