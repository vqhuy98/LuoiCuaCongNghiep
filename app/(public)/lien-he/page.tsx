import { Metadata } from "next";
import { absoluteUrl, buildSeoMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildSeoMetadata({
  title: "Liên Hệ Báo Giá Lưỡi Cưa Công Nghiệp",
  description: "Liên hệ đội kỹ thuật để tư vấn chọn lưỡi cưa theo vật liệu, máy cắt và năng suất mục tiêu.",
  canonical: absoluteUrl("/lien-he")
});

export default function ContactPage() {
  return (
    <div className="container py-8">
      <div className="mx-auto max-w-3xl rounded-lg border border-slate-200 bg-white p-8">
        <h1 className="text-3xl font-bold text-slate-900">Liên hệ</h1>
        <p className="mt-3 text-slate-700">
          Cần tư vấn nhanh về lưỡi cưa vòng hoặc lưỡi cưa đĩa? Gửi thông tin qua giỏ báo giá hoặc liên hệ trực tiếp:
        </p>
        <div className="mt-6 space-y-2 text-slate-700">
          <p>- Hotline kỹ thuật: 0909 123 456</p>
          <p>- Email: sales@luoicuacongnghiep.vn</p>
          <p>- Địa chỉ kho: KCN Tân Bình, TP.HCM</p>
          <p>- Thời gian: 08:00 - 17:30 (Thứ 2 - Thứ 7)</p>
        </div>
      </div>
    </div>
  );
}
