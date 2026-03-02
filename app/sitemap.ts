import { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/db/seo";
import { absoluteUrl } from "@/lib/seo/metadata";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, posts } = await getSitemapEntries();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: absoluteUrl("/"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1
    },
    {
      url: absoluteUrl("/san-pham"),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9
    },
    {
      url: absoluteUrl("/kien-thuc"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.7
    },
    {
      url: absoluteUrl("/bao-gia"),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.6
    },
    {
      url: absoluteUrl("/lien-he"),
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5
    }
  ];

  const productRoutes = products.map((item) => ({
    url: absoluteUrl(`/san-pham/${item.slug}`),
    lastModified: item.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.8
  }));

  const blogRoutes = posts.map((item) => ({
    url: absoluteUrl(`/kien-thuc/${item.slug}`),
    lastModified: item.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.6
  }));

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
