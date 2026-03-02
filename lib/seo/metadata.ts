import type { Metadata } from "next";

const siteName = "Catalog Lưỡi Máy Cưa Công Nghiệp";
const defaultDescription =
  "Catalog lưỡi cưa công nghiệp cho nhà máy cơ khí: lọc theo thông số kỹ thuật, xem chi tiết và gửi yêu cầu báo giá.";

export function getBaseUrl() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/$/, "");
  }
  return "http://localhost:3000";
}

export function absoluteUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${getBaseUrl()}${normalized}`;
}

type BuildSeoMetadataInput = {
  title: string;
  description?: string;
  canonical: string;
  openGraphImage?: string;
};

export function buildSeoMetadata(input: BuildSeoMetadataInput): Metadata {
  const description = input.description || defaultDescription;
  return {
    title: input.title,
    description,
    alternates: {
      canonical: input.canonical
    },
    openGraph: {
      title: input.title,
      description,
      type: "website",
      siteName,
      url: input.canonical,
      images: input.openGraphImage ? [{ url: input.openGraphImage }] : undefined
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description,
      images: input.openGraphImage ? [input.openGraphImage] : undefined
    }
  };
}
