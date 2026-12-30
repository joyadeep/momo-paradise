export type Region = "FR" | "NP";

export const SUPPORTED_REGIONS: Region[] = ["FR", "NP"];
export const DEFAULT_REGION: Region = "FR";
export const REGION_COOKIE = "region";
export const REGION_HEADER = "x-region";

export function isValidRegion(value?: string | null): value is Region {
  if (!value) return false;
  const upper = value.trim().toUpperCase();
  return upper === "FR" || upper === "NP";
}

export function parseRegion(value?: string | null): Region {
  if (!value) return DEFAULT_REGION;
  const upper = value.trim().toUpperCase();
  if (upper === "NP") return "NP";
  return DEFAULT_REGION;
}

export function regionToSlug(region: Region): string {
  return region.toLowerCase();
}

/**
 * Extracts the region from a pathname starting with `/fr` or `/np`.
 * Returns `null` if no valid region prefix is present.
 */
export function extractRegionFromPathname(pathname: string): {
  region: Region;
  slug: string;
  restPathname: string;
} | null {
  const match = /^\/(fr|np)(\/.*|$)/i.exec(pathname);
  if (!match) return null;

  const slug = match[1].toLowerCase();
  const restPathname = match[2] || "/";
  return {
    region: slug.toUpperCase() as Region,
    slug,
    restPathname,
  };
}

/**
 * Prefixes an internal href with `/{region}` (e.g. `/collection` -> `/fr/collection`).
 * Leaves external URLs, hash links, `/api/*`, and already-prefixed paths unchanged.
 */
export function withRegionPath(href: string, region: Region): string {
  if (!href || !href.startsWith("/")) return href;
  if (href.startsWith("//") || href.startsWith("/api/") || href === "/api") {
    return href;
  }
  if (extractRegionFromPathname(href)) {
    return href;
  }

  const slug = regionToSlug(region);
  if (href === "/") return `/${slug}`;
  if (href.startsWith("/?")) return `/${slug}${href.slice(1)}`;
  return `/${slug}${href}`;
}

/**
 * Reads geo headers provided by common hosting providers/CDNs.
 * Maps Nepal ("NP") to "NP" and everything else to the default ("FR").
 */
export function detectRegionFromHeaders(headerList: {
  get(name: string): string | null;
}): Region {
  const country =
    headerList.get("x-vercel-ip-country") ??
    headerList.get("cf-ipcountry") ??
    headerList.get("cloudfront-viewer-country");

  return parseRegion(country);
}
