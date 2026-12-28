import { ProductBadges } from "@/components/productBadges";
import { Card, CardContent } from "@/components/ui/card";
import { formatPriceRange, type PriceRange } from "@/lib/formatMoney";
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
  priceRange?: PriceRange | null;
  images: Array<{ url: string; altText: string | null }>;
};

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
        const image = product.images[0];
        const priceLabel = formatPriceRange(product.priceRange, product.price);

        return (
          <Link href={`/product/${product.handle}`} key={product.id}>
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
          </Link>
        );
      })}
    </div>
  );
};

export default ProductGrid;
