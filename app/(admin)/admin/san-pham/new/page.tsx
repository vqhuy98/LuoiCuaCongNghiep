import { Metadata } from "next";
import { AdminProductForm } from "@/components/admin/admin-product-form";
import { AdminShell } from "@/components/admin/admin-shell";
import { listAdminBrands } from "@/lib/db/admin";
import { requireAdminAuth } from "@/server/auth/adminAuth";

export const metadata: Metadata = {
  title: "Admin - Tạo sản phẩm"
};

export default async function AdminCreateProductPage() {
  await requireAdminAuth();
  const brands = await listAdminBrands();

  return (
    <AdminShell>
      <AdminProductForm brands={brands} />
    </AdminShell>
  );
}
