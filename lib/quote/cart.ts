import { QuoteCartItem } from "@/lib/quote/types";

export const QUOTE_CART_COOKIE_KEY = "quote_cart";

export function parseQuoteCart(raw: string | undefined): QuoteCartItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const record = item as Record<string, unknown>;
        const productId = Number(record.productId);
        const quantity = Number(record.quantity);
        const note = typeof record.note === "string" ? record.note.trim() : undefined;
        if (!Number.isInteger(productId) || productId <= 0) return null;
        if (!Number.isInteger(quantity) || quantity <= 0) return null;
        return { productId, quantity, note };
      })
      .filter((item): item is QuoteCartItem => Boolean(item));
  } catch {
    return [];
  }
}

export function stringifyQuoteCart(items: QuoteCartItem[]) {
  return JSON.stringify(items);
}
