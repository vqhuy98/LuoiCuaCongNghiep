import { cookies } from "next/headers";
import { Metadata } from "next";
import { QuoteCartTable } from "@/components/quote/quote-cart-table";
import { QuoteRequestForm } from "@/components/quote/quote-request-form";
import { Button } from "@/components/ui/button";
import { formatVnd } from "@/lib/catalog/format";
import { getProductsByIds } from "@/lib/db/products";
import { parseQuoteCart, QUOTE_CART_COOKIE_KEY } from "@/lib/quote/cart";
import { absoluteUrl, buildSeoMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildSeoMetadata({
  title: "Giỏ Báo Giá Lưỡi Cưa Công Nghiệp",
  description: "Tổng hợp sản phẩm quan tâm và gửi yêu cầu báo giá nhanh cho bộ phận kinh doanh.",
  canonical: absoluteUrl("/bao-gia")
});

export default async function QuotePage() {
  const cookieStore = await cookies();
  const cart = parseQuoteCart(cookieStore.get(QUOTE_CART_COOKIE_KEY)?.value);
  const products = await getProductsByIds(cart.map((item) => item.productId));
  const productMap = new Map(products.map((product) => [product.id, product]));

  const cartViewItems = cart
    .map((item) => {
      const product = productMap.get(item.productId);
      if (!product) return null;
      return {
        productId: item.productId,
        name: product.name,
        slug: product.slug,
        priceVnd: product.priceVnd,
        quantity: item.quantity,
        note: item.note
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const total = cartViewItems.reduce((sum, item) => sum + item.priceVnd * item.quantity, 0);

  return (
    <div className="container space-y-8 py-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">Giỏ báo giá</h1>
        <p className="text-slate-600">Không thanh toán online. Chúng tôi sẽ liên hệ và gửi báo giá theo nhu cầu thực tế.</p>
      </header>

      {cartViewItems.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-700">Chưa có sản phẩm trong giỏ báo giá.</p>
          <Button asChild className="mt-4">
            <a href="/san-pham">Đi đến catalog</a>
          </Button>
        </div>
      ) : (
        <>
          <QuoteCartTable items={cartViewItems} />
          <div className="text-right text-lg font-semibold text-primary">Tạm tính: {formatVnd(total)}</div>
          <QuoteRequestForm />
        </>
      )}
    </div>
  );
}
