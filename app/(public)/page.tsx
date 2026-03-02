import Link from "next/link";
import { Metadata } from "next";
import { ProductCard } from "@/components/catalog/product-card";
import { Button } from "@/components/ui/button";
import { getHomepageProducts } from "@/lib/db/products";
import { absoluteUrl, buildSeoMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildSeoMetadata({
  title: "Lưỡi Máy Cưa Công Nghiệp | Catalog B2B cho Nhà Máy",
  description:
    "Chuyên catalog lưỡi cưa vòng và lưỡi cưa đĩa công nghiệp. Lọc theo thông số kỹ thuật và gửi yêu cầu báo giá nhanh.",
  canonical: absoluteUrl("/")
});

export default async function HomePage() {
  const products = await getHomepageProducts();

  return (
    <div>
      <section className="border-b border-slate-200 bg-gradient-to-r from-slate-900 to-blue-900 py-20 text-white">
        <div className="container grid gap-10 md:grid-cols-2 md:items-center">
          <div className="space-y-5">
            <p className="inline-block rounded-full border border-blue-300/40 bg-blue-800/30 px-3 py-1 text-xs uppercase tracking-widest">
              Industrial B2B Catalog
            </p>
            <h1 className="text-4xl font-bold leading-tight">
              Lưỡi máy cưa công nghiệp
              <br />
              cho nhà máy cơ khí
            </h1>
            <p className="text-blue-100">
              Tra cứu nhanh theo đường kính, TPI, vật liệu lưỡi và vật liệu cắt. Hỗ trợ báo giá theo số lượng cho xưởng và
              nhà máy sản xuất.
            </p>
            <div className="flex gap-3">
              <Button asChild>
                <Link href="/san-pham">Xem catalog</Link>
              </Button>
              <Button variant="outline" asChild className="border-blue-200/50 bg-transparent text-white hover:bg-blue-800/20">
                <Link href="/bao-gia">Gửi yêu cầu báo giá</Link>
              </Button>
            </div>
          </div>
          <div className="rounded-xl border border-blue-300/20 bg-slate-900/40 p-6">
            <h2 className="text-lg font-semibold">Nhóm sản phẩm chính</h2>
            <ul className="mt-4 space-y-3 text-sm text-blue-100">
              <li>- Lưỡi cưa vòng Bi-Metal M42/M51: 2360 - 5000 mm</li>
              <li>- Lưỡi cưa đĩa HSS/TCT/Carbide: 255 - 405 mm</li>
              <li>- Pitch biến thiên giảm rung khi cắt thép và inox</li>
              <li>- Báo giá theo nhu cầu máy và vật liệu thực tế</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="container py-12">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Sản phẩm nổi bật</h2>
          <Link href="/san-pham" className="text-sm font-medium text-primary">
            Xem toàn bộ →
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
