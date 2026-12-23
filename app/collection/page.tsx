import { getAllProducts } from "@/lib/graphql/queries/productQueries";
import ProductGrid from "./productGrid";

type Props = {
  searchParams: Promise<{ type?: string | string[] }>;
};

const page = async ({ searchParams }: Props) => {
  const { type } = await searchParams;
  const selectedType = Array.isArray(type) ? type[0] : type;
  const products = await getAllProducts(selectedType);

  return <ProductGrid products={products} selectedType={selectedType} />;
};

export default page;