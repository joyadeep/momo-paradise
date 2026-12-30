import { notFound } from "next/navigation";
import { isValidRegion, SUPPORTED_REGIONS } from "@/lib/regionConfig";

export function generateStaticParams() {
  return SUPPORTED_REGIONS.map((region) => ({
    region: region.toLowerCase(),
  }));
}

export default async function RegionLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ region: string }>;
}) {
  const { region } = await params;

  if (!isValidRegion(region)) {
    notFound();
  }

  return children;
}
