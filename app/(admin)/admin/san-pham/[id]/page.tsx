import { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminProductForm } from "@/components/admin/admin-product-form";
import { AdminShell } from "@/components/admin/admin-shell";
import { getAdminProductById, listAdminBrands } from "@/lib/db/admin";
import { requireAdminAuth } from "@/server/auth/adminAuth";

type AdminEditProductPageProps = {
  params: Promise<{ id: string }>;
};

export const metadata: Metadata = {
  title: "Admin - Cập nhật sản phẩm"
};

export default async function AdminEditProductPage({ params }: AdminEditProductPageProps) {
  await requireAdminAuth();
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    notFound();
  }

  const [product, brands] = await Promise.all([getAdminProductById(productId), listAdminBrands()]);
  if (!product) {
    notFound();
  }

  return (
    <AdminShell>
      <AdminProductForm brands={brands} product={product} />
    </AdminShell>
  );
}
