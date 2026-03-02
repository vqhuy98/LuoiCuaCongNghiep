import { unstable_cache } from "next/cache";
import { BladeType, Prisma } from "@prisma/client";
import { PRODUCT_PAGE_SIZE, ProductFilterParams, buildProductWhere, getProductOrderBy } from "@/lib/filters/productFilters";
import { prisma } from "@/lib/prisma/client";

const productListSelect = {
  id: true,
  slug: true,
  name: true,
  bladeType: true,
  bladeMaterial: true,
  priceVnd: true,
  inStock: true,
  stockQty: true,
  diameterMm: true,
  lengthMm: true,
  widthMm: true,
  tpi: true,
  thicknessMm: true,
  teethCount: true,
  brand: {
    select: {
      id: true,
      name: true,
      slug: true
    }
  },
  images: {
    select: {
      id: true,
      url: true,
      alt: true,
      sortOrder: true
    },
    orderBy: {
      sortOrder: "asc" as const
    },
    take: 1
  },
  cutMaterials: {
    select: {
      cutMaterial: true
    }
  }
} satisfies Prisma.ProductSelect;

export type ProductCardItem = Prisma.ProductGetPayload<{ select: typeof productListSelect }>;

export async function listProducts(filters: ProductFilterParams) {
  const where = buildProductWhere(filters);
  const skip = (filters.page - 1) * PRODUCT_PAGE_SIZE;
  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      orderBy: getProductOrderBy(filters),
      skip,
      take: PRODUCT_PAGE_SIZE,
      select: productListSelect
    }),
    prisma.product.count({ where })
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PRODUCT_PAGE_SIZE));
  return { items, total, totalPages };
}

export const getCatalogFilterOptions = unstable_cache(
  async () => {
    const [brands, tpies, diameters, lengths, widths] = await Promise.all([
      prisma.brand.findMany({
        orderBy: { name: "asc" },
        select: { name: true, slug: true }
      }),
      prisma.product.findMany({
        where: { tpi: { not: null } },
        select: { tpi: true },
        distinct: ["tpi"],
        orderBy: { tpi: "asc" }
      }),
      prisma.product.findMany({
        where: { diameterMm: { not: null } },
        select: { diameterMm: true },
        distinct: ["diameterMm"],
        orderBy: { diameterMm: "asc" }
      }),
      prisma.product.findMany({
        where: { lengthMm: { not: null } },
        select: { lengthMm: true },
        distinct: ["lengthMm"],
        orderBy: { lengthMm: "asc" }
      }),
      prisma.product.findMany({
        where: { widthMm: { not: null } },
        select: { widthMm: true },
        distinct: ["widthMm"],
        orderBy: { widthMm: "asc" }
      })
    ]);

    return {
      brands,
      tpi: tpies.map((item) => item.tpi).filter((value): value is string => Boolean(value)),
      diameters: diameters.map((item) => item.diameterMm).filter((value): value is number => value !== null),
      lengths: lengths.map((item) => item.lengthMm).filter((value): value is number => value !== null),
      widths: widths.map((item) => item.widthMm).filter((value): value is number => value !== null)
    };
  },
  ["catalog-filter-options"],
  { revalidate: 3600 }
);

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: {
      brand: {
        select: { name: true, slug: true }
      },
      images: {
        orderBy: { sortOrder: "asc" }
      },
      cutMaterials: {
        select: { cutMaterial: true }
      }
    }
  });
}

export async function getRelatedProducts(productId: number, bladeType: BladeType) {
  return prisma.product.findMany({
    where: {
      bladeType,
      id: { not: productId },
      inStock: true
    },
    take: 4,
    orderBy: { createdAt: "desc" },
    select: productListSelect
  });
}

export const getHomepageProducts = unstable_cache(
  async () => {
    return prisma.product.findMany({
      where: { inStock: true },
      orderBy: { createdAt: "desc" },
      take: 6,
      select: productListSelect
    });
  },
  ["homepage-products"],
  { revalidate: 3600 }
);

export async function getProductsByIds(productIds: number[]) {
  if (productIds.length === 0) return [];
  return prisma.product.findMany({
    where: { id: { in: productIds } },
    select: {
      id: true,
      name: true,
      slug: true,
      priceVnd: true
    }
  });
}
