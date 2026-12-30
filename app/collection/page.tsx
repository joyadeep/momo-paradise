import { getAllProductsPage } from "@/lib/graphql/queries/productQueries";
import ProductGrid from "./productGrid";

type Props = {
  searchParams: Promise<{ type?: string | string[] }>;
};

const page = async ({ searchParams }: Props) => {
  const { type } = await searchParams;
  const selectedType = Array.isArray(type) ? type[0] : type;
  const { products, pageInfo } = await getAllProductsPage({
    type: selectedType,
    first: 12,
  });

  return (
    <ProductGrid
      key={selectedType ?? "all"}
      products={products}
      selectedType={selectedType}
      initialPageInfo={pageInfo}
      enableAutoPagination
    />
  );
};

export default page;
