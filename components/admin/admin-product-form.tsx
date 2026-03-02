"use client";

import { BladeMaterial, BladeType, CutMaterial } from "@prisma/client";
import { useActionState } from "react";
import { saveProductAction } from "@/server/actions/adminActions";
import { SubmitButton } from "@/components/forms/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type AdminProductFormProps = {
  brands: Array<{ id: number; name: string }>;
  product?: {
    id: number;
    sku: string;
    slug: string;
    name: string;
    bladeType: BladeType;
    brandId: number;
    bladeMaterial: BladeMaterial;
    priceVnd: number;
    inStock: boolean;
    stockQty: number;
    description: string;
    specsJson: unknown;
    diameterMm: number | null;
    boreMm: number | null;
    thicknessMm: number | null;
    teethCount: number | null;
    lengthMm: number | null;
    widthMm: number | null;
    tpi: string | null;
    cutMaterials: Array<{ cutMaterial: CutMaterial }>;
    images: Array<{ url: string }>;
  };
};

const initialState = {
  success: false,
  message: ""
};

export function AdminProductForm({ brands, product }: AdminProductFormProps) {
  const [state, action] = useActionState(saveProductAction, initialState);
  const selectedCutMaterials = new Set(product?.cutMaterials.map((item) => item.cutMaterial));
  const imageUrls = product?.images.map((img) => img.url) ?? ["", ""];

  return (
    <form action={action} className="space-y-6 rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900">{product ? "Cập nhật sản phẩm" : "Tạo sản phẩm mới"}</h2>
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="sku">SKU</Label>
          <Input id="sku" name="sku" defaultValue={product?.sku} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="slug">Slug</Label>
          <Input id="slug" name="slug" defaultValue={product?.slug} required />
        </div>
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="name">Tên sản phẩm</Label>
          <Input id="name" name="name" defaultValue={product?.name} required />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="bladeType">Loại lưỡi</Label>
          <select
            id="bladeType"
            name="bladeType"
            defaultValue={product?.bladeType || "BAND"}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            {Object.values(BladeType).map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="bladeMaterial">Vật liệu lưỡi</Label>
          <select
            id="bladeMaterial"
            name="bladeMaterial"
            defaultValue={product?.bladeMaterial || "BI_METAL"}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            {Object.values(BladeMaterial).map((material) => (
              <option key={material} value={material}>
                {material}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="brandId">Thương hiệu</Label>
          <select
            id="brandId"
            name="brandId"
            defaultValue={product?.brandId || brands[0]?.id}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            {brands.map((brand) => (
              <option key={brand.id} value={brand.id}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="priceVnd">Giá VND</Label>
          <Input id="priceVnd" name="priceVnd" type="number" defaultValue={product?.priceVnd ?? 500000} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="stockQty">Số lượng kho</Label>
          <Input id="stockQty" name="stockQty" type="number" defaultValue={product?.stockQty ?? 0} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="inStock">Trạng thái kho</Label>
          <select
            id="inStock"
            name="inStock"
            defaultValue={String(product?.inStock ?? true)}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            <option value="true">Còn hàng</option>
            <option value="false">Hết hàng</option>
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Mô tả</Label>
        <Textarea id="description" name="description" rows={4} defaultValue={product?.description} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="specsJson">Thông số JSON</Label>
        <Textarea id="specsJson" name="specsJson" rows={5} defaultValue={JSON.stringify(product?.specsJson || {}, null, 2)} />
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="diameterMm">Diameter (mm)</Label>
          <Input id="diameterMm" name="diameterMm" type="number" defaultValue={product?.diameterMm ?? undefined} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="boreMm">Bore (mm)</Label>
          <Input id="boreMm" name="boreMm" type="number" step="0.1" defaultValue={product?.boreMm ?? undefined} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="thicknessMm">Thickness (mm)</Label>
          <Input
            id="thicknessMm"
            name="thicknessMm"
            type="number"
            step="0.1"
            defaultValue={product?.thicknessMm ?? undefined}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="teethCount">Teeth / TPI</Label>
          <Input id="teethCount" name="teethCount" type="number" defaultValue={product?.teethCount ?? undefined} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lengthMm">Length (mm)</Label>
          <Input id="lengthMm" name="lengthMm" type="number" defaultValue={product?.lengthMm ?? undefined} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="widthMm">Width (mm)</Label>
          <Input id="widthMm" name="widthMm" type="number" defaultValue={product?.widthMm ?? undefined} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="tpi">TPI text</Label>
          <Input id="tpi" name="tpi" defaultValue={product?.tpi ?? ""} />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Vật liệu cắt phù hợp</Label>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
          {Object.values(CutMaterial).map((item) => (
            <label key={item} className="inline-flex items-center gap-2 rounded border border-slate-200 p-2 text-sm">
              <input type="checkbox" name="cutMaterials" value={item} defaultChecked={selectedCutMaterials.has(item)} />
              {item}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Ảnh sản phẩm (URL)</Label>
        <div className="grid gap-2">
          {Array.from({ length: Math.max(2, imageUrls.length) }).map((_, index) => (
            <Input key={index} name="imageUrls" defaultValue={imageUrls[index] || ""} placeholder={`Image URL ${index + 1}`} />
          ))}
        </div>
      </div>

      {state.message ? <p className={`text-sm ${state.success ? "text-green-700" : "text-red-600"}`}>{state.message}</p> : null}
      <SubmitButton pendingText="Đang lưu...">Lưu sản phẩm</SubmitButton>
    </form>
  );
}
