import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma/client";

export const listBlogPosts = unstable_cache(
  async () => {
    return prisma.blogPost.findMany({
      orderBy: { publishedAt: "desc" },
      select: {
        slug: true,
        title: true,
        excerpt: true,
        publishedAt: true,
        metaTitle: true,
        metaDescription: true
      }
    });
  },
  ["blog-list"],
  { revalidate: 1800 }
);

export async function getBlogPostBySlug(slug: string) {
  return prisma.blogPost.findUnique({
    where: { slug }
  });
}
