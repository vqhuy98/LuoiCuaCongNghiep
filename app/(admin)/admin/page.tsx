import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/server/auth/adminAuth";

export default async function AdminIndexPage() {
  if (await isAdminAuthenticated()) {
    redirect("/admin/san-pham");
  }
  redirect("/admin/login");
}
