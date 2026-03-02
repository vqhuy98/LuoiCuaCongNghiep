import { BladeMaterial, BladeType, CutMaterial } from "@prisma/client";
import { ProductFilterParams } from "@/lib/filters/productFilters";
import { bladeMaterialLabel, bladeTypeLabel, cutMaterialLabel } from "@/lib/catalog/format";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ProductFilterFormProps = {
  filters: ProductFilterParams;
  options: {
    brands: Array<{ name: string; slug: string }>;
    tpi: string[];
    diameters: number[];
    lengths: number[];
    widths: number[];
  };
};

export function ProductFilterForm({ filters, options }: ProductFilterFormProps) {
  return (
    <form className="space-y-4 rounded-lg border border-slate-200 bg-white p-4" method="GET">
      <div className="space-y-2">
        <Label htmlFor="q">Tìm kiếm</Label>
        <Input id="q" name="q" placeholder="Tên sản phẩm..." defaultValue={filters.q} />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="bladeType">Loại lưỡi</Label>
          <select
            id="bladeType"
            name="bladeType"
            defaultValue={filters.bladeType || ""}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            <option value="">Tất cả</option>
            {Object.values(BladeType).map((value) => (
              <option key={value} value={value}>
                {bladeTypeLabel[value]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="brand">Thương hiệu</Label>
          <select
            id="brand"
            name="brand"
            defaultValue={filters.brandSlug || ""}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            <option value="">Tất cả</option>
            {options.brands.map((brand) => (
              <option key={brand.slug} value={brand.slug}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="bladeMaterial">Vật liệu lưỡi</Label>
          <select
            id="bladeMaterial"
            name="bladeMaterial"
            defaultValue={filters.bladeMaterial || ""}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            <option value="">Tất cả</option>
            {Object.values(BladeMaterial).map((value) => (
              <option key={value} value={value}>
                {bladeMaterialLabel[value]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="cutMaterial">Vật liệu cắt</Label>
          <select
            id="cutMaterial"
            name="cutMaterial"
            defaultValue={filters.cutMaterial || ""}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            <option value="">Tất cả</option>
            {Object.values(CutMaterial).map((value) => (
              <option key={value} value={value}>
                {cutMaterialLabel[value]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="space-y-2">
          <Label htmlFor="minPrice">Giá từ</Label>
          <Input id="minPrice" name="minPrice" type="number" defaultValue={filters.minPrice} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="maxPrice">Giá đến</Label>
          <Input id="maxPrice" name="maxPrice" type="number" defaultValue={filters.maxPrice} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="diameterMm">Đường kính (mm)</Label>
          <select
            id="diameterMm"
            name="diameterMm"
            defaultValue={filters.diameterMm || ""}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            <option value="">Tất cả</option>
            {options.diameters.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="tpi">TPI</Label>
          <select
            id="tpi"
            name="tpi"
            defaultValue={filters.tpi || ""}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            <option value="">Tất cả</option>
            {options.tpi.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="lengthMm">Chiều dài (mm)</Label>
          <select
            id="lengthMm"
            name="lengthMm"
            defaultValue={filters.lengthMm || ""}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            <option value="">Tất cả</option>
            {options.lengths.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="widthMm">Bản rộng (mm)</Label>
          <select
            id="widthMm"
            name="widthMm"
            defaultValue={filters.widthMm || ""}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            <option value="">Tất cả</option>
            {options.widths.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="sort">Sắp xếp</Label>
          <select
            id="sort"
            name="sort"
            defaultValue={filters.sort}
            className="h-10 w-full rounded-md border border-input bg-white px-3 text-sm"
          >
            <option value="latest">Mới nhất</option>
            <option value="price_asc">Giá tăng dần</option>
            <option value="price_desc">Giá giảm dần</option>
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" name="inStock" value="1" defaultChecked={filters.inStock === true} className="h-4 w-4" />
          Chỉ hiển thị hàng có sẵn
        </label>
      </div>

      <div className="flex gap-2">
        <Button type="submit">Lọc sản phẩm</Button>
        <Button variant="outline" asChild>
          <a href="/san-pham">Xóa bộ lọc</a>
        </Button>
      </div>
    </form>
  );
}
