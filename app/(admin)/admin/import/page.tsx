import { Metadata } from "next";
import { AdminImportPage } from "@/components/admin/admin-import-page";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminAuth } from "@/server/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin - Import Excel"
};

export default async function AdminImportPageRoute() {
  await requireAdminAuth();

  return (
    <AdminShell>
      <AdminImportPage />
    </AdminShell>
  );
}
