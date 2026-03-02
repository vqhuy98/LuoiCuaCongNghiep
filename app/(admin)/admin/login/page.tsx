import { Metadata } from "next";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { isAdminAuthenticated } from "@/server/auth/adminAuth";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Đăng nhập quản trị"
};

export default async function AdminLoginPage() {
  if (await isAdminAuthenticated()) {
    redirect("/admin/san-pham");
  }

  return (
    <div className="container flex min-h-[70vh] items-center justify-center py-8">
      <div className="w-full max-w-md space-y-4">
        <h1 className="text-center text-2xl font-bold text-slate-900">Đăng nhập quản trị</h1>
        <AdminLoginForm />
      </div>
    </div>
  );
}
