import { getProductsByCollection } from "@/lib/graphql/queries/productByCollectionQuery";
import ProductGrid from "../productGrid";

type Props = {
  params: Promise<{ handle: string }>;
  searchParams: Promise<{ type?: string | string[] }>;
};

const page = async ({ params, searchParams }: Props) => {
  const { handle } = await params;
  const { type } = await searchParams;
  const selectedType = Array.isArray(type) ? type[0] : type;
  const products = await getProductsByCollection(handle, selectedType);

  return <ProductGrid products={products} selectedType={selectedType} />;
};

export default page;