import { MetadataRoute } from "next";
import { getBaseUrl } from "@/lib/seo/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/san-pham", "/kien-thuc", "/bao-gia", "/lien-he"],
        disallow: ["/admin"]
      }
    ],
    sitemap: `${getBaseUrl()}/sitemap.xml`,
    host: getBaseUrl()
  };
}
