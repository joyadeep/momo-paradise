import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export type ProductCardItem = {
  id: string;
  title: string;
  handle: string;
  tags: string[];
  collections?: Array<{ handle: string; title: string }>;
  price: { amount: string; currencyCode: string } | null;
  images: Array<{ url: string; altText: string | null }>;
};

type BadgeKey = "best-selling" | "new-in" | "sale";

const KEY_TO_BADGE: Record<string, BadgeKey> = {
  "best-selling": "best-selling",
  "best selling": "best-selling",
  best_selling: "best-selling",
  bestseller: "best-selling",
  "new-in": "new-in",
  "new in": "new-in",
  new: "new-in",
  sale: "sale",
};

const BADGE_LABELS: Record<BadgeKey, string> = {
  "best-selling": "Best Selling",
  "new-in": "New In",
  sale: "Sale",
};

const BADGE_ORDER: BadgeKey[] = ["best-selling", "new-in", "sale"];

/** Maps product collections and tags to ordered, deduplicated badge pills. */
function getProductBadges(product: ProductCardItem): Array<{ key: BadgeKey; label: string; className: string }> {
  const matched = new Set<BadgeKey>();
  const candidates = [
    ...(product.collections ?? []).flatMap((c) => [c.handle, c.title]),
    ...(product.tags ?? []),
  ];

  for (const raw of candidates) {
    const key = KEY_TO_BADGE[raw.trim().toLowerCase()];
    if (key) matched.add(key);
  }

  const ordered = BADGE_ORDER.filter((key) => matched.has(key));
  const hasBestSelling = matched.has("best-selling");

  return ordered.map((key) => {
    if (key === "sale") {
      return { key, label: BADGE_LABELS[key], className: "bg-pink-500 text-white" };
    }
    if (key === "new-in" && hasBestSelling) {
      return { key, label: BADGE_LABELS[key], className: "bg-green-100 text-green-800" };
    }
    return { key, label: BADGE_LABELS[key], className: "bg-green-800 text-white" };
  });
}

/** Renders the collection product grid with empty state and overlaid tag badges. */
const ProductGrid = ({
  products,
  selectedType,
}: {
  products: ProductCardItem[];
  selectedType?: string;
}) => {
  if (!products?.length) {
    return (
      <div className="text-green-800 flex flex-col items-center justify-center gap-2">
        <ShoppingBag size={48} className="text-center" strokeWidth={1.5} />
        <p>No products found{selectedType ? ` for "${selectedType}"` : ""}.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
      {products.map((product) => {
        const badges = getProductBadges(product);
        const image = product.images[0];

        return (
          <Link href={`/product/${product.handle}`} key={product.id}>
            <Card className="bg-transparent border-0 shadow-none ring-0 p-0">
              <CardContent className="p-0 m-0">
                <div className="relative aspect-3/4 w-full overflow-hidden rounded-lg">
                  {badges.length > 0 && (
                    <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
                      {badges.map((badge) => (
                        <Badge
                          key={badge.key}
                          className={cn(
                            "rounded-full px-3 py-1 text-xs font-medium tracking-normal normal-case",
                            badge.className
                          )}
                        >
                          {badge.label}
                        </Badge>
                      ))}
                    </div>
                  )}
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
                {product.price && (
                  <h5 className="text-green-800">
                    {`${product.price.currencyCode} ${product.price.amount}`}
                  </h5>
                )}
              </CardContent>
            </Card>
          </Link>
        );
      })}
    </div>
  );
};

export default ProductGrid;
