import { Metadata } from "next";
import { CatalogPagination } from "@/components/catalog/catalog-pagination";
import { ProductFilterForm } from "@/components/catalog/product-filter-form";
import { ProductCard } from "@/components/catalog/product-card";
import { getCatalogFilterOptions, listProducts } from "@/lib/db/products";
import { parseProductFilters } from "@/lib/filters/productFilters";
import { absoluteUrl, buildSeoMetadata } from "@/lib/seo/metadata";

export const revalidate = 300;

export const metadata: Metadata = buildSeoMetadata({
  title: "Catalog Lưỡi Máy Cưa Công Nghiệp",
  description: "Lọc lưỡi cưa công nghiệp theo loại lưỡi, kích thước, TPI, thương hiệu và vật liệu cắt.",
  canonical: absoluteUrl("/san-pham")
});

type ProductListingPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ProductListingPage({ searchParams }: ProductListingPageProps) {
  const resolvedSearchParams = await searchParams;
  const filters = parseProductFilters(resolvedSearchParams);
  const [options, result] = await Promise.all([getCatalogFilterOptions(), listProducts(filters)]);

  return (
    <div className="container space-y-8 py-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">Catalog sản phẩm</h1>
        <p className="text-slate-600">Lọc theo thông số kỹ thuật để tìm đúng lưỡi phù hợp dây chuyền cắt của bạn.</p>
      </header>

      <ProductFilterForm filters={filters} options={options} />

      <div className="flex items-center justify-between text-sm text-slate-600">
        <p>Tìm thấy {result.total} sản phẩm</p>
        <p>
          Trang {filters.page}/{result.totalPages}
        </p>
      </div>

      {result.items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
          Không tìm thấy sản phẩm phù hợp bộ lọc hiện tại.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {result.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      <CatalogPagination filters={filters} totalPages={result.totalPages} />
    </div>
  );
}
