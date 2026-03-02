import type { Metadata } from "next";
import { Roboto_Condensed } from "next/font/google";
import "./globals.css";
import { absoluteUrl, buildSeoMetadata } from "@/lib/seo/metadata";

const robotoCondensed = Roboto_Condensed({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "700"]
});

export const metadata: Metadata = buildSeoMetadata({
  title: "Lưỡi Máy Cưa Công Nghiệp | Catalog B2B",
  description:
    "Catalog lưỡi máy cưa công nghiệp cho nhà máy cơ khí: lưỡi cưa vòng, lưỡi cưa đĩa, lọc kỹ thuật, báo giá nhanh.",
  canonical: absoluteUrl("/")
});

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body className={robotoCondensed.className}>{children}</body>
    </html>
  );
}
