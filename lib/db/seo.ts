import { prisma } from "@/lib/prisma/client";

export async function getSitemapEntries() {
  try {
    const [products, posts] = await Promise.all([
      prisma.product.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.blogPost.findMany({ select: { slug: true, updatedAt: true } })
    ]);
    return { products, posts };
  } catch {
    return { products: [], posts: [] };
  }
}
