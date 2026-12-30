import { cookies, headers } from "next/headers";
import {
  DEFAULT_REGION,
  isValidRegion,
  parseRegion,
  REGION_COOKIE,
  REGION_HEADER,
  type Region,
} from "./regionConfig";

export {
  DEFAULT_REGION,
  isValidRegion,
  parseRegion,
  REGION_COOKIE,
  REGION_HEADER,
  type Region,
};

/**
 * Server helper to get the active region ("FR" or "NP").
 * Reads `x-region` forwarded by `proxy.ts` first so explicit `?region=`
 * changes apply immediately on the same render, then falls back to cookie.
 */
export async function getCurrentRegion(): Promise<Region> {
  const headerStore = await headers();
  const headerRegion = headerStore.get(REGION_HEADER);
  if (isValidRegion(headerRegion)) {
    return headerRegion.toUpperCase() as Region;
  }

  const cookieStore = await cookies();
  const cookieRegion = cookieStore.get(REGION_COOKIE)?.value;
  return parseRegion(cookieRegion);
}
