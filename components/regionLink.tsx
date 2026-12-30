"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { parseRegion, withRegionPath, type Region } from "@/lib/regionConfig";

export function useRegion(): Region {
  const params = useParams<{ region?: string }>();
  return parseRegion(params?.region);
}

type RegionLinkProps = Omit<React.ComponentProps<typeof Link>, "href"> & {
  href: string;
};

export function RegionLink({ href, ...props }: RegionLinkProps) {
  const region = useRegion();
  return <Link href={withRegionPath(href, region)} {...props} />;
}
