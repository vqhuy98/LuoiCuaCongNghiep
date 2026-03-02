import { Product } from "@prisma/client";
import { absoluteUrl } from "@/lib/seo/metadata";

type ProductSchemaInput = {
  product: Product & {
    brand: { name: string; slug: string };
    images: Array<{ url: string }>;
  };
};

export function buildProductJsonLd({ product }: ProductSchemaInput) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    brand: {
      "@type": "Brand",
      name: product.brand.name
    },
    image: product.images.map((image) => image.url),
    description: product.description,
    sku: product.sku,
    category: product.bladeType,
    url: absoluteUrl(`/san-pham/${product.slug}`),
    offers: {
      "@type": "Offer",
      priceCurrency: "VND",
      price: product.priceVnd,
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: absoluteUrl(`/san-pham/${product.slug}`)
    }
  };
}
