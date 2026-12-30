"use client";

import { RegionLink } from "@/components/regionLink";
import { usePathname } from "next/navigation";
import { extractRegionFromPathname } from "@/lib/regionConfig";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/account", label: "Overview" },
  { href: "/account/profile", label: "Profile" },
  { href: "/account/orders", label: "Orders" },
];

export function AccountNav() {
  const pathname = usePathname();
  const restPathname = extractRegionFromPathname(pathname)?.restPathname ?? pathname;

  return (
    <nav
      aria-label="Account navigation"
      className="flex flex-wrap items-center justify-between gap-4 border-b border-pink-200/80 font-ibm-plex-mono text-xs uppercase tracking-widest"
    >
      <div className="flex items-center gap-6">
        {navItems.map((item) => {
          const isActive =
            item.href === "/account"
              ? restPathname === "/account"
              : restPathname.startsWith(item.href);

          return (
            <RegionLink
              key={item.href}
              href={item.href}
              className={cn(
                "-mb-px border-b-2 py-3 transition-colors",
                isActive
                  ? "border-[#842C3A] font-semibold text-[#842C3A]"
                  : "border-transparent text-stone-500 hover:text-[#7b2d2d]"
              )}
            >
              {item.label}
            </RegionLink>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => window.location.assign("/api/auth/logout")}
        className="cursor-pointer py-3 text-stone-500 uppercase transition-colors hover:text-[#842C3A]"
      >
        Logout
      </button>
    </nav>
  );
}
