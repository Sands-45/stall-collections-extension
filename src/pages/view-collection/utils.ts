import type {
  UnifiedInventoryItemType,
  UnifiedVariantPriceType,
  UnifiedVariantsType,
} from "@use-stall/types";

export const safe_to_string = (value: unknown): string => {
  if (value === null || value === undefined) return "-";
  const output = String(value).trim();
  return output.length > 0 ? output : "-";
};

export const safe_to_number = (value: unknown): number => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const normalized = value.replace(/,/g, "").trim();
    if (!normalized) return 0;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
};

export const format_currency = (
  value: unknown,
  currency = "USD",
  locale = "en-US",
): string => {
  const amount = safe_to_number(value);

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency.toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency.toUpperCase()}`;
  }
};

export const capitalize_words = (value: string): string => {
  return value
    .split(" ")
    .map((segment) =>
      segment.length > 0
        ? `${segment.charAt(0).toUpperCase()}${segment.slice(1).toLowerCase()}`
        : "",
    )
    .join(" ")
    .trim();
};

export const to_string_array = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];

  return value
    .filter((item) => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
};

export const pick_price = (prices: UnifiedVariantPriceType[], location: string) => {
  const list = Array.isArray(prices) ? prices : [];
  return list.find((entry) => to_string_array(entry.locations).includes(location)) ?? list[0];
};

export const product_price = (variants: UnifiedVariantsType[], location: string) => {
  const main = variants.find((variant) => variant.default) ?? variants[0];
  return pick_price(main?.prices ?? [], location);
};

export const sum_stock = (levels: UnifiedInventoryItemType[]) =>
  levels.reduce((total, level) => total + safe_to_number(level.in_stock), 0);
