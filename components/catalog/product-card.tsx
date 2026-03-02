import Image from "next/image";
import Link from "next/link";
import { ProductCardItem } from "@/lib/db/products";
import { bladeMaterialLabel, bladeTypeLabel, cutMaterialLabel, formatVnd } from "@/lib/catalog/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { addToQuoteCart } from "@/server/actions/quoteActions";

type ProductCardProps = {
  product: ProductCardItem;
};

export function ProductCard({ product }: ProductCardProps) {
  const image = product.images[0];
  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
      <Link href={`/san-pham/${product.slug}`} className="block">
        <div className="relative aspect-[4/3] bg-slate-100">
          <Image
            src={image?.url || "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80"}
            alt={image?.alt || product.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        </div>
      </Link>
      <div className="space-y-3 p-4">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{bladeTypeLabel[product.bladeType]}</Badge>
          <Badge variant="outline">{bladeMaterialLabel[product.bladeMaterial]}</Badge>
          {product.inStock ? <Badge>Kho: {product.stockQty}</Badge> : <Badge variant="destructive">Hết hàng</Badge>}
        </div>
        <Link href={`/san-pham/${product.slug}`}>
          <h3 className="line-clamp-2 text-base font-bold text-slate-900">{product.name}</h3>
        </Link>
        <p className="text-sm text-slate-600">Thương hiệu: {product.brand.name}</p>
        <p className="text-sm text-slate-700">
          Vật liệu cắt: {product.cutMaterials.map((item) => cutMaterialLabel[item.cutMaterial]).join(", ")}
        </p>
        <div className="text-lg font-semibold text-primary">{formatVnd(product.priceVnd)}</div>
        <form action={addToQuoteCart} className="flex items-center gap-2">
          <input type="hidden" name="productId" value={product.id} />
          <input
            type="number"
            name="quantity"
            min={1}
            defaultValue={1}
            className="h-10 w-20 rounded-md border border-slate-300 px-2 text-sm"
          />
          <Button type="submit" className="flex-1">
            Thêm báo giá
          </Button>
        </form>
      </div>
    </article>
  );
}
