import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
  return (
    <div className="container py-24 text-center">
      <h1 className="text-3xl font-bold text-slate-900">Không tìm thấy nội dung</h1>
      <p className="mt-3 text-slate-600">Liên kết có thể đã thay đổi hoặc dữ liệu chưa được cập nhật.</p>
      <Button asChild className="mt-6">
        <Link href="/">Về trang chủ</Link>
      </Button>
    </div>
  );
}
