import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Flame, Sparkles, Star, Tag, type LucideIcon } from "lucide-react";

type BadgeKey = "sale" | "new-in" | "best-selling" | "featured";

export type BadgeSource = {
  tags?: string[];
  collections?: Array<{ handle: string; title: string }>;
};

const KEY_TO_BADGE: Record<string, BadgeKey> = {
  sale: "sale",
  "new-in": "new-in",
  "new in": "new-in",
  new: "new-in",
  "best-selling": "best-selling",
  "best selling": "best-selling",
  best_selling: "best-selling",
  bestseller: "best-selling",
  featured: "featured",
};

const BADGE_CONFIG: Record<
  BadgeKey,
  { label: string; Icon: LucideIcon; className: string }
> = {
  sale: {
    label: "Sale",
    Icon: Tag,
    className: "bg-rose-100 text-rose-800",
  },
  "new-in": {
    label: "New",
    Icon: Sparkles,
    className: "bg-emerald-100 text-emerald-800",
  },
  "best-selling": {
    label: "Best Selling",
    Icon: Flame,
    className: "bg-amber-100 text-amber-800",
  },
  featured: {
    label: "Featured",
    Icon: Star,
    className: "bg-purple-100 text-purple-800",
  },
};

const BADGE_ORDER: BadgeKey[] = ["sale", "new-in", "best-selling", "featured"];
const MAX_BADGES = 2;

/** Maps product collections and tags to up to 2 badge pills ordered by priority. */
export function getProductBadges(product?: BadgeSource | null) {
  if (!product) return [];

  const matched = new Set<BadgeKey>();
  const candidates = [
    ...(product.collections ?? []).flatMap((c) => [c.handle, c.title]),
    ...(product.tags ?? []),
  ];

  for (const raw of candidates) {
    const key = KEY_TO_BADGE[raw.trim().toLowerCase()];
    if (key) matched.add(key);
  }

  return BADGE_ORDER.filter((key) => matched.has(key))
    .slice(0, MAX_BADGES)
    .map((key) => ({ key, ...BADGE_CONFIG[key] }));
}

/** Renders up to 2 priority-ordered badge pills overlaid on a relative product image container. */
export function ProductBadges({ product }: { product?: BadgeSource | null }) {
  const badges = getProductBadges(product);
  if (badges.length === 0) return null;

  return (
    <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
      {badges.map(({ key, label, Icon, className }) => (
        <Badge
          key={key}
          className={cn(
            "rounded-full px-3 py-1 text-xs font-medium tracking-normal normal-case",
            className
          )}
        >
          <Icon className="size-3" />
          {label}
        </Badge>
      ))}
    </div>
  );
}
