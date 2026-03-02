import Link from "next/link";

const publicNav = [
  { href: "/", label: "Trang chủ" },
  { href: "/san-pham", label: "Sản phẩm" },
  { href: "/kien-thuc", label: "Kiến thức" },
  { href: "/lien-he", label: "Liên hệ" },
  { href: "/bao-gia", label: "Giỏ báo giá" }
];

export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="min-h-screen bg-slate-100 industrial-grid-bg">
      <header className="border-b border-slate-200 bg-white">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="font-bold text-primary">
            CATALO CƯA CÔNG NGHIỆP
          </Link>
          <nav className="hidden gap-6 md:flex">
            {publicNav.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm font-medium text-slate-700 hover:text-primary">
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main>{children}</main>
      <footer className="mt-16 border-t border-slate-200 bg-slate-50">
        <div className="container py-8 text-sm text-slate-600">
          <p>© {new Date().getFullYear()} CATALO CƯA CÔNG NGHIỆP. Chuyên lưỡi máy cưa công nghiệp cho nhà máy.</p>
        </div>
      </footer>
    </div>
  );
}
