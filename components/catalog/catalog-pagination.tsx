import Link from "next/link";
import { buildProductFilterQuery, ProductFilterParams } from "@/lib/filters/productFilters";
import { Button } from "@/components/ui/button";

type CatalogPaginationProps = {
  filters: ProductFilterParams;
  totalPages: number;
};

export function CatalogPagination({ filters, totalPages }: CatalogPaginationProps) {
  if (totalPages <= 1) return null;

  const prevPage = filters.page - 1;
  const nextPage = filters.page + 1;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).slice(
    Math.max(0, filters.page - 3),
    Math.min(totalPages, filters.page + 2)
  );

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {filters.page <= 1 ? (
        <Button variant="outline" disabled>
          Trước
        </Button>
      ) : (
        <Button variant="outline" asChild>
          <Link href={`/san-pham?${buildProductFilterQuery({ ...filters, page: prevPage }).toString()}`}>Trước</Link>
        </Button>
      )}
      {pages.map((page) => (
        <Button key={page} variant={page === filters.page ? "default" : "outline"} asChild>
          <Link href={`/san-pham?${buildProductFilterQuery({ ...filters, page }).toString()}`}>{page}</Link>
        </Button>
      ))}
      {filters.page >= totalPages ? (
        <Button variant="outline" disabled>
          Sau
        </Button>
      ) : (
        <Button variant="outline" asChild>
          <Link href={`/san-pham?${buildProductFilterQuery({ ...filters, page: nextPage }).toString()}`}>Sau</Link>
        </Button>
      )}
    </div>
  );
}
