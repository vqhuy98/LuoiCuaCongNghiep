import { CutMaterial, Prisma, Product } from "@prisma/client";
import { prisma } from "@/lib/prisma/client";

const adminProductListSelect = {
  id: true,
  sku: true,
  name: true,
  slug: true,
  bladeType: true,
  bladeMaterial: true,
  priceVnd: true,
  inStock: true,
  stockQty: true,
  brand: {
    select: {
      name: true
    }
  }
} satisfies Prisma.ProductSelect;

export type AdminProductListItem = Prisma.ProductGetPayload<{ select: typeof adminProductListSelect }>;

export async function listAdminProducts() {
  return prisma.product.findMany({
    orderBy: { createdAt: "desc" },
    select: adminProductListSelect
  });
}

export async function listAdminBrands() {
  return prisma.brand.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true
    }
  });
}

export async function getAdminProductById(id: number) {
  return prisma.product.findUnique({
    where: { id },
    include: {
      cutMaterials: true,
      images: {
        orderBy: { sortOrder: "asc" }
      }
    }
  });
}

export type ProductMutationInput = {
  sku: string;
  slug: string;
  name: string;
  bladeType: Product["bladeType"];
  brandId: number;
  bladeMaterial: Product["bladeMaterial"];
  priceVnd: number;
  inStock: boolean;
  stockQty: number;
  description: string;
  specsJson: Prisma.InputJsonValue;
  diameterMm?: number | null;
  boreMm?: number | null;
  thicknessMm?: number | null;
  teethCount?: number | null;
  lengthMm?: number | null;
  widthMm?: number | null;
  tpi?: string | null;
  cutMaterials: CutMaterial[];
  imageUrls: string[];
};

export async function createAdminProduct(input: ProductMutationInput) {
  return prisma.product.create({
    data: {
      sku: input.sku,
      slug: input.slug,
      name: input.name,
      bladeType: input.bladeType,
      brandId: input.brandId,
      bladeMaterial: input.bladeMaterial,
      priceVnd: input.priceVnd,
      inStock: input.inStock,
      stockQty: input.stockQty,
      description: input.description,
      specsJson: input.specsJson,
      diameterMm: input.diameterMm ?? null,
      boreMm: input.boreMm ?? null,
      thicknessMm: input.thicknessMm ?? null,
      teethCount: input.teethCount ?? null,
      lengthMm: input.lengthMm ?? null,
      widthMm: input.widthMm ?? null,
      tpi: input.tpi ?? null,
      cutMaterials: {
        create: input.cutMaterials.map((cutMaterial) => ({ cutMaterial }))
      },
      images: {
        create: input.imageUrls.slice(0, 6).map((url, index) => ({
          url,
          alt: `${input.name} image ${index + 1}`,
          sortOrder: index + 1
        }))
      }
    }
  });
}

export async function updateAdminProduct(id: number, input: ProductMutationInput) {
  return prisma.product.update({
    where: { id },
    data: {
      sku: input.sku,
      slug: input.slug,
      name: input.name,
      bladeType: input.bladeType,
      brandId: input.brandId,
      bladeMaterial: input.bladeMaterial,
      priceVnd: input.priceVnd,
      inStock: input.inStock,
      stockQty: input.stockQty,
      description: input.description,
      specsJson: input.specsJson,
      diameterMm: input.diameterMm ?? null,
      boreMm: input.boreMm ?? null,
      thicknessMm: input.thicknessMm ?? null,
      teethCount: input.teethCount ?? null,
      lengthMm: input.lengthMm ?? null,
      widthMm: input.widthMm ?? null,
      tpi: input.tpi ?? null,
      cutMaterials: {
        deleteMany: {},
        create: input.cutMaterials.map((cutMaterial) => ({ cutMaterial }))
      },
      images: {
        deleteMany: {},
        create: input.imageUrls.slice(0, 6).map((url, index) => ({
          url,
          alt: `${input.name} image ${index + 1}`,
          sortOrder: index + 1
        }))
      }
    }
  });
}

export async function deleteAdminProduct(id: number) {
  return prisma.product.delete({
    where: { id }
  });
}
