"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useRegion } from "../regionLink";
import {
  extractRegionFromPathname,
  parseRegion,
  SUPPORTED_REGIONS,
  withRegionPath,
  type Region,
} from "@/lib/regionConfig";

const REGION_LABELS: Record<Region, string> = {
  FR: "France",
  NP: "Nepal",
};

export function RegionSelect() {
  const currentRegion = useRegion();
  const pathname = usePathname();
  const router = useRouter();

  const handleRegionChange = (value: string) => {
    const nextRegion = parseRegion(value);
    if (nextRegion === currentRegion) return;

    const extracted = extractRegionFromPathname(pathname);
    const restPathname = extracted ? extracted.restPathname : pathname || "/";
    const nextPath = withRegionPath(restPathname, nextRegion);
    const search = typeof window !== "undefined" ? window.location.search : "";

    router.push(`${nextPath}${search}`);
    router.refresh();
  };

  return (
    <Select value={currentRegion} onValueChange={handleRegionChange}>
      <SelectTrigger
        aria-label="Select market"
        className="h-auto w-fit cursor-pointer border-none px-0 py-0 text-xs font-roboto-mono uppercase text-green-800 data-[size=default]:h-auto md:text-sm [&_svg]:text-green-800"
      >
        <SelectValue>{currentRegion}</SelectValue>
      </SelectTrigger>
      <SelectContent align="end" position="popper">
        {SUPPORTED_REGIONS.map((region) => (
          <SelectItem
            key={region}
            value={region}
            className="font-roboto-mono text-xs uppercase text-green-800 md:text-sm"
          >
            {region} — {REGION_LABELS[region]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
