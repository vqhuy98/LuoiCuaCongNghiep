import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPostBySlug } from "@/lib/db/blog";
import { absoluteUrl, buildSeoMetadata } from "@/lib/seo/metadata";

type BlogDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    return buildSeoMetadata({
      title: "Không tìm thấy bài viết",
      canonical: absoluteUrl(`/kien-thuc/${slug}`)
    });
  }
  return buildSeoMetadata({
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
    canonical: absoluteUrl(`/kien-thuc/${post.slug}`)
  });
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) {
    notFound();
  }

  return (
    <article className="container py-8">
      <div className="mx-auto max-w-3xl rounded-lg border border-slate-200 bg-white p-8">
        <p className="text-sm text-slate-500">{new Date(post.publishedAt).toLocaleDateString("vi-VN")}</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">{post.title}</h1>
        <p className="mt-4 leading-7 text-slate-700">{post.content}</p>
      </div>
    </article>
  );
}
