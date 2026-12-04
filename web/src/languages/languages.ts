export type LanguageCode = "en" | "hi";

export interface LanguageConfig {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  locale: string;
}

export const SUPPORTED_LANGUAGES: Record<LanguageCode, LanguageConfig> = {
  en: {
    code: "en",
    label: "English",
    nativeLabel: "EN",
    locale: "en-US",
  },
  hi: {
    code: "hi",
    label: "Hindi",
    nativeLabel: "हिन्दी",
    locale: "hi-IN",
  },
};

export function formatPropertyPrice(
  price: number,
  mode: string,
  currency: "USD" | "INR" = "USD",
  compact = false,
): string {
  const isRent = mode === "rent" || mode === "commercial_lease" || mode === "pg";
  const symbol = currency === "INR" ? "₹" : "$";
  let formatted: string;

  if (compact && price >= 1000 && !isRent) {
    formatted = `${symbol}${Math.round(price / 1000)}k`;
  } else {
    formatted = `${symbol}${new Intl.NumberFormat("en-US").format(Math.round(price))}`;
  }
  return isRent ? `${formatted}/mo` : formatted;
}

export function formatArea(areaSqFt: number): string {
  return `${new Intl.NumberFormat("en-US").format(Math.round(areaSqFt))} sq ft`;
}
