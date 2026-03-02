import Image from "next/image";
import Link from "next/link";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/catalog/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getProductBySlug, getRelatedProducts } from "@/lib/db/products";
import { bladeMaterialLabel, bladeTypeLabel, cutMaterialLabel, formatVnd } from "@/lib/catalog/format";
import { absoluteUrl, buildSeoMetadata } from "@/lib/seo/metadata";
import { buildProductJsonLd } from "@/lib/seo/productSchema";
import { addToQuoteCart } from "@/server/actions/quoteActions";

type ProductDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return buildSeoMetadata({
      title: "Không tìm thấy sản phẩm",
      canonical: absoluteUrl(`/san-pham/${slug}`)
    });
  }
  return buildSeoMetadata({
    title: `${product.name} | ${product.brand.name}`,
    description: product.description,
    canonical: absoluteUrl(`/san-pham/${product.slug}`),
    openGraphImage: product.images[0]?.url
  });
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = await getRelatedProducts(product.id, product.bladeType);
  const jsonLd = buildProductJsonLd({
    product: {
      ...product,
      brand: product.brand,
      images: product.images
    }
  });

  return (
    <div className="container space-y-10 py-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-slate-200 bg-white">
            <Image
              src={product.images[0]?.url || "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80"}
              alt={product.images[0]?.alt || product.name}
              fill
              className="object-cover"
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {product.images.slice(1).map((image) => (
              <div key={image.id} className="relative aspect-[4/3] overflow-hidden rounded-md border border-slate-200">
                <Image src={image.url} alt={image.alt} fill className="object-cover" sizes="25vw" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <Badge>{bladeTypeLabel[product.bladeType]}</Badge>
            <Badge variant="outline">{bladeMaterialLabel[product.bladeMaterial]}</Badge>
            {product.inStock ? <Badge variant="secondary">Còn hàng {product.stockQty}</Badge> : <Badge variant="destructive">Hết hàng</Badge>}
          </div>
          <h1 className="text-3xl font-bold text-slate-900">{product.name}</h1>
          <p className="text-slate-700">{product.description}</p>
          <p className="text-xl font-semibold text-primary">{formatVnd(product.priceVnd)}</p>
          <p className="text-sm text-slate-600">Thương hiệu: {product.brand.name}</p>
          <p className="text-sm text-slate-600">
            Vật liệu cắt: {product.cutMaterials.map((item) => cutMaterialLabel[item.cutMaterial]).join(", ")}
          </p>

          <form action={addToQuoteCart} className="rounded-lg border border-slate-200 bg-white p-4">
            <input type="hidden" name="productId" value={product.id} />
            <div className="flex items-end gap-3">
              <div className="space-y-1">
                <label htmlFor="quantity" className="text-sm font-medium text-slate-700">
                  Số lượng
                </label>
                <input
                  id="quantity"
                  type="number"
                  name="quantity"
                  min={1}
                  defaultValue={1}
                  className="h-10 w-24 rounded-md border border-slate-300 px-2"
                />
              </div>
              <Button type="submit">Thêm vào giỏ báo giá</Button>
              <Button type="button" variant="outline" asChild>
                <Link href="/bao-gia">Xem giỏ báo giá</Link>
              </Button>
            </div>
          </form>
        </div>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold text-slate-900">Thông số kỹ thuật</h2>
        <div className="grid gap-3 text-sm text-slate-700 md:grid-cols-2">
          {product.bladeType === "CIRCULAR" ? (
            <>
              <p>Đường kính: {product.diameterMm ?? "-"} mm</p>
              <p>Lỗ tâm: {product.boreMm ?? "-"} mm</p>
              <p>Độ dày: {product.thicknessMm ?? "-"} mm</p>
              <p>Số răng: {product.teethCount ?? "-"}</p>
            </>
          ) : (
            <>
              <p>Chiều dài: {product.lengthMm ?? "-"} mm</p>
              <p>Bản rộng: {product.widthMm ?? "-"} mm</p>
              <p>Độ dày: {product.thicknessMm ?? "-"} mm</p>
              <p>TPI: {product.tpi ?? "-"}</p>
            </>
          )}
        </div>
      </section>

      {relatedProducts.length > 0 ? (
        <section>
          <h2 className="mb-4 text-2xl font-bold text-slate-900">Sản phẩm cùng nhóm</h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
