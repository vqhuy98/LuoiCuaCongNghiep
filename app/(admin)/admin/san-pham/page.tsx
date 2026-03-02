import Link from "next/link";
import { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { bladeTypeLabel, formatVnd } from "@/lib/catalog/format";
import { listAdminProducts } from "@/lib/db/admin";
import { deleteProductAction } from "@/server/actions/adminActions";
import { requireAdminAuth } from "@/server/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin - Sản phẩm"
};

export default async function AdminProductListPage() {
  await requireAdminAuth();
  const products = await listAdminProducts();

  return (
    <AdminShell>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Quản lý sản phẩm</h1>
        <Button asChild>
          <Link href="/admin/san-pham/new">Tạo sản phẩm</Link>
        </Button>
      </div>
      <div className="rounded-lg border border-slate-200 bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead>Tên</TableHead>
              <TableHead>Loại</TableHead>
              <TableHead>Thương hiệu</TableHead>
              <TableHead>Giá</TableHead>
              <TableHead>Tồn kho</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((product) => (
              <TableRow key={product.id}>
                <TableCell>{product.id}</TableCell>
                <TableCell>{product.sku}</TableCell>
                <TableCell>{product.name}</TableCell>
                <TableCell>{bladeTypeLabel[product.bladeType]}</TableCell>
                <TableCell>{product.brand.name}</TableCell>
                <TableCell>{formatVnd(product.priceVnd)}</TableCell>
                <TableCell>{product.inStock ? product.stockQty : "Hết hàng"}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" asChild>
                      <Link href={`/admin/san-pham/${product.id}`}>Sửa</Link>
                    </Button>
                    <form action={deleteProductAction}>
                      <input type="hidden" name="id" value={product.id} />
                      <Button size="sm" variant="ghost" type="submit">
                        Xóa
                      </Button>
                    </form>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </AdminShell>
  );
}
