import Link from "next/link";
import { adminLogoutAction } from "@/server/actions/adminActions";
import { Button } from "@/components/ui/button";

export function AdminShell({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex h-14 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/admin/san-pham" className="font-semibold text-primary">
              Admin Catalog
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/admin/san-pham">Sản phẩm</Link>
              <Link href="/admin/import">Import Excel</Link>
              <Link href="/admin/bao-gia">Báo giá</Link>
            </nav>
          </div>
          <form action={adminLogoutAction}>
            <Button type="submit" variant="outline" size="sm">
              Đăng xuất
            </Button>
          </form>
        </div>
      </header>
      <div className="container py-6">{children}</div>
    </div>
  );
}
