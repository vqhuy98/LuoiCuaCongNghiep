"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createQuoteFromCart } from "@/lib/db/quotes";
import { parseQuoteCart, QUOTE_CART_COOKIE_KEY, stringifyQuoteCart } from "@/lib/quote/cart";
import { QuoteFormState } from "@/lib/quote/types";
import { quoteFormSchema } from "@/lib/quote/validation";

const addCartSchema = z.object({
  productId: z.coerce.number().int().positive(),
  quantity: z.coerce.number().int().min(1).max(999),
  note: z.string().max(300).optional()
});

async function setCartCookie(value: string) {
  const store = await cookies();
  store.set(QUOTE_CART_COOKIE_KEY, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14
  });
}

export async function addToQuoteCart(formData: FormData) {
  const parsed = addCartSchema.safeParse({
    productId: formData.get("productId"),
    quantity: formData.get("quantity"),
    note: formData.get("note") || undefined
  });
  if (!parsed.success) return;

  const store = await cookies();
  const current = parseQuoteCart(store.get(QUOTE_CART_COOKIE_KEY)?.value);
  const existing = current.find((item) => item.productId === parsed.data.productId);
  if (existing) {
    existing.quantity += parsed.data.quantity;
    if (parsed.data.note) existing.note = parsed.data.note;
  } else {
    current.push(parsed.data);
  }
  await setCartCookie(stringifyQuoteCart(current));
  revalidatePath("/bao-gia");
}

export async function updateQuoteCartItem(formData: FormData) {
  const parsed = addCartSchema.safeParse({
    productId: formData.get("productId"),
    quantity: formData.get("quantity"),
    note: formData.get("note") || undefined
  });
  if (!parsed.success) return;

  const store = await cookies();
  const current = parseQuoteCart(store.get(QUOTE_CART_COOKIE_KEY)?.value).map((item) =>
    item.productId === parsed.data.productId ? parsed.data : item
  );
  await setCartCookie(stringifyQuoteCart(current));
  revalidatePath("/bao-gia");
}

export async function removeQuoteCartItem(formData: FormData) {
  const productId = Number(formData.get("productId"));
  if (!Number.isInteger(productId) || productId <= 0) return;

  const store = await cookies();
  const current = parseQuoteCart(store.get(QUOTE_CART_COOKIE_KEY)?.value).filter((item) => item.productId !== productId);
  await setCartCookie(stringifyQuoteCart(current));
  revalidatePath("/bao-gia");
}

export async function submitQuoteRequest(
  _prevState: QuoteFormState,
  formData: FormData
): Promise<QuoteFormState> {
  const payload = {
    companyName: formData.get("companyName"),
    contactName: formData.get("contactName"),
    phone: formData.get("phone"),
    email: formData.get("email"),
    address: formData.get("address"),
    note: formData.get("note")
  };
  const parsed = quoteFormSchema.safeParse(payload);

  if (!parsed.success) {
    return {
      success: false,
      message: "Vui lòng kiểm tra lại thông tin.",
      errors: parsed.error.flatten().fieldErrors
    };
  }

  const store = await cookies();
  const cartItems = parseQuoteCart(store.get(QUOTE_CART_COOKIE_KEY)?.value);

  try {
    const quote = await createQuoteFromCart(parsed.data, cartItems);
    store.delete(QUOTE_CART_COOKIE_KEY);
    revalidatePath("/bao-gia");
    revalidatePath("/admin/bao-gia");
    return {
      success: true,
      message: "Yêu cầu báo giá đã được ghi nhận.",
      quoteCode: quote.code
    };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Không thể gửi yêu cầu lúc này."
    };
  }
}
