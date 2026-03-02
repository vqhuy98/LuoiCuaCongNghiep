import Link from "next/link";
import { Metadata } from "next";
import { listBlogPosts } from "@/lib/db/blog";
import { absoluteUrl, buildSeoMetadata } from "@/lib/seo/metadata";

export const revalidate = 1800;

export const metadata: Metadata = buildSeoMetadata({
  title: "Kiến Thức Lưỡi Cưa Công Nghiệp",
  description: "Chia sẻ kỹ thuật chọn lưỡi cưa vòng, lưỡi cưa đĩa, vận hành và tối ưu tuổi thọ lưỡi cưa.",
  canonical: absoluteUrl("/kien-thuc")
});

export default async function BlogListPage() {
  const posts = await listBlogPosts();

  return (
    <div className="container space-y-8 py-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-slate-900">Kiến thức kỹ thuật</h1>
        <p className="text-slate-600">Tổng hợp bài viết phục vụ đội vận hành và quản lý sản xuất.</p>
      </header>

      <div className="grid gap-4">
        {posts.map((post) => (
          <article key={post.slug} className="rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-semibold text-slate-900">
              <Link href={`/kien-thuc/${post.slug}`}>{post.title}</Link>
            </h2>
            <p className="mt-2 text-sm text-slate-500">{new Date(post.publishedAt).toLocaleDateString("vi-VN")}</p>
            <p className="mt-3 text-slate-700">{post.excerpt}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
