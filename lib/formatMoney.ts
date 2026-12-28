export type Money = {
  amount: string;
  currencyCode: string;
};

export type PriceRange = {
  minVariantPrice: Money;
  maxVariantPrice: Money;
};

export function formatMoney(amount: string | number | undefined, currencyCode: string | undefined, locale = "en-US") {
  if (amount === undefined || currencyCode === undefined) return "—";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currencyCode,
  }).format(Number(amount));
}

/** Formats a single price when min/max match, or `min - max` when variant prices differ. */
export function formatPriceRange(
  priceRange?: PriceRange | null,
  fallbackPrice?: Money | null
): string {
  const min = priceRange?.minVariantPrice ?? fallbackPrice;
  const max = priceRange?.maxVariantPrice ?? min;

  if (!min || !max) return "";

  if (Number(min.amount) === Number(max.amount)) {
    return `${min.currencyCode} ${min.amount}`;
  }

  return `${min.currencyCode} ${min.amount} - ${max.currencyCode} ${max.amount}`;
}