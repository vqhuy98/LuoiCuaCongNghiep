import { BladeMaterial, BladeType, CutMaterial, Prisma } from "@prisma/client";

export const PRODUCT_PAGE_SIZE = 12;

const bladeTypes = new Set(Object.values(BladeType));
const bladeMaterials = new Set(Object.values(BladeMaterial));
const cutMaterials = new Set(Object.values(CutMaterial));

export type ProductSort = "latest" | "price_asc" | "price_desc";

export type ProductFilterParams = {
  q?: string;
  bladeType?: BladeType;
  brandSlug?: string;
  bladeMaterial?: BladeMaterial;
  cutMaterial?: CutMaterial;
  inStock?: boolean;
  minPrice?: number;
  maxPrice?: number;
  diameterMm?: number;
  lengthMm?: number;
  widthMm?: number;
  tpi?: string;
  page: number;
  sort: ProductSort;
};

type SearchParamsInput = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function toNumber(value: string | undefined) {
  if (!value) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function parseProductFilters(searchParams: SearchParamsInput): ProductFilterParams {
  const bladeTypeRaw = firstValue(searchParams.bladeType)?.toUpperCase();
  const bladeMaterialRaw = firstValue(searchParams.bladeMaterial)?.toUpperCase();
  const cutMaterialRaw = firstValue(searchParams.cutMaterial)?.toUpperCase();
  const inStockRaw = firstValue(searchParams.inStock);
  const sortRaw = firstValue(searchParams.sort) as ProductSort | undefined;
  const pageRaw = toNumber(firstValue(searchParams.page));

  const bladeType = bladeTypeRaw && bladeTypes.has(bladeTypeRaw as BladeType) ? (bladeTypeRaw as BladeType) : undefined;
  const bladeMaterial =
    bladeMaterialRaw && bladeMaterials.has(bladeMaterialRaw as BladeMaterial)
      ? (bladeMaterialRaw as BladeMaterial)
      : undefined;
  const cutMaterial =
    cutMaterialRaw && cutMaterials.has(cutMaterialRaw as CutMaterial) ? (cutMaterialRaw as CutMaterial) : undefined;

  return {
    q: firstValue(searchParams.q)?.trim() || undefined,
    bladeType,
    brandSlug: firstValue(searchParams.brand)?.trim() || undefined,
    bladeMaterial,
    cutMaterial,
    inStock: inStockRaw === "1" ? true : inStockRaw === "0" ? false : undefined,
    minPrice: toNumber(firstValue(searchParams.minPrice)),
    maxPrice: toNumber(firstValue(searchParams.maxPrice)),
    diameterMm: toNumber(firstValue(searchParams.diameterMm)),
    lengthMm: toNumber(firstValue(searchParams.lengthMm)),
    widthMm: toNumber(firstValue(searchParams.widthMm)),
    tpi: firstValue(searchParams.tpi)?.trim() || undefined,
    page: pageRaw && pageRaw > 0 ? pageRaw : 1,
    sort: sortRaw === "price_asc" || sortRaw === "price_desc" ? sortRaw : "latest"
  };
}

export function buildProductWhere(filters: ProductFilterParams): Prisma.ProductWhereInput {
  return {
    ...(filters.q
      ? {
          OR: [
            { name: { contains: filters.q, mode: "insensitive" } },
            { description: { contains: filters.q, mode: "insensitive" } }
          ]
        }
      : {}),
    ...(filters.bladeType ? { bladeType: filters.bladeType } : {}),
    ...(filters.brandSlug ? { brand: { slug: filters.brandSlug } } : {}),
    ...(filters.bladeMaterial ? { bladeMaterial: filters.bladeMaterial } : {}),
    ...(filters.cutMaterial ? { cutMaterials: { some: { cutMaterial: filters.cutMaterial } } } : {}),
    ...(filters.inStock !== undefined ? { inStock: filters.inStock } : {}),
    ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
      ? {
          priceVnd: {
            ...(filters.minPrice !== undefined ? { gte: filters.minPrice } : {}),
            ...(filters.maxPrice !== undefined ? { lte: filters.maxPrice } : {})
          }
        }
      : {}),
    ...(filters.diameterMm !== undefined ? { diameterMm: filters.diameterMm } : {}),
    ...(filters.lengthMm !== undefined ? { lengthMm: filters.lengthMm } : {}),
    ...(filters.widthMm !== undefined ? { widthMm: filters.widthMm } : {}),
    ...(filters.tpi ? { tpi: filters.tpi } : {})
  };
}

export function getProductOrderBy(filters: ProductFilterParams): Prisma.ProductOrderByWithRelationInput[] {
  if (filters.sort === "price_asc") {
    return [{ priceVnd: "asc" }];
  }
  if (filters.sort === "price_desc") {
    return [{ priceVnd: "desc" }];
  }
  return [{ createdAt: "desc" }];
}

export function buildProductFilterQuery(filters: Partial<ProductFilterParams>) {
  const params = new URLSearchParams();
  const entries: Array<[string, string | number | undefined]> = [
    ["q", filters.q],
    ["bladeType", filters.bladeType],
    ["brand", filters.brandSlug],
    ["bladeMaterial", filters.bladeMaterial],
    ["cutMaterial", filters.cutMaterial],
    ["inStock", filters.inStock === undefined ? undefined : filters.inStock ? "1" : "0"],
    ["minPrice", filters.minPrice],
    ["maxPrice", filters.maxPrice],
    ["diameterMm", filters.diameterMm],
    ["lengthMm", filters.lengthMm],
    ["widthMm", filters.widthMm],
    ["tpi", filters.tpi],
    ["page", filters.page && filters.page > 1 ? filters.page : undefined],
    ["sort", filters.sort && filters.sort !== "latest" ? filters.sort : undefined]
  ];

  for (const [key, value] of entries) {
    if (value !== undefined && value !== "") {
      params.set(key, String(value));
    }
  }
  return params;
}
