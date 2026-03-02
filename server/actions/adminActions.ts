"use server";

import { BladeMaterial, BladeType, CutMaterial, Prisma, QuoteStatus } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminProduct, deleteAdminProduct, updateAdminProduct } from "@/lib/db/admin";
import { updateQuoteStatus } from "@/lib/db/quotes";
import {
  clearAdminSessionCookie,
  isAdminAuthenticated,
  setAdminSessionCookie,
  validateAdminPassword
} from "@/server/auth/adminAuth";

type ActionState = {
  success: boolean;
  message: string;
};

const loginSchema = z.object({
  password: z.string().min(1)
});

const productSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  sku: z.string().min(1),
  slug: z.string().min(2),
  name: z.string().min(4),
  bladeType: z.nativeEnum(BladeType),
  brandId: z.coerce.number().int().positive(),
  bladeMaterial: z.nativeEnum(BladeMaterial),
  priceVnd: z.coerce.number().int().min(100000),
  inStock: z.coerce.boolean(),
  stockQty: z.coerce.number().int().min(0),
  description: z.string().min(10),
  specsJson: z.string().min(2),
  diameterMm: z.coerce.number().int().optional(),
  boreMm: z.coerce.number().optional(),
  thicknessMm: z.coerce.number().optional(),
  teethCount: z.coerce.number().int().optional(),
  lengthMm: z.coerce.number().int().optional(),
  widthMm: z.coerce.number().int().optional(),
  tpi: z.string().optional(),
  cutMaterials: z.array(z.nativeEnum(CutMaterial)).min(1),
  imageUrls: z.array(z.string().url()).min(1)
});

function normalizeMaybeNumber(value: FormDataEntryValue | null) {
  if (!value) return undefined;
  const str = String(value).trim();
  if (!str) return undefined;
  const num = Number(str);
  return Number.isFinite(num) ? num : undefined;
}

function parseArray(formData: FormData, key: string) {
  return formData
    .getAll(key)
    .map((v) => String(v).trim())
    .filter(Boolean);
}

export async function adminLoginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({ password: formData.get("password") });
  if (!parsed.success) {
    return { success: false, message: "Vui lòng nhập mật khẩu quản trị." };
  }
  const valid = await validateAdminPassword(parsed.data.password);
  if (!valid) {
    return { success: false, message: "Mật khẩu không đúng." };
  }
  await setAdminSessionCookie();
  revalidatePath("/admin");
  return { success: true, message: "Đăng nhập thành công." };
}

export async function adminLogoutAction() {
  await clearAdminSessionCookie();
  revalidatePath("/admin");
}

export async function saveProductAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await isAdminAuthenticated())) {
    return { success: false, message: "Phiên đăng nhập hết hạn." };
  }

  let specsJson: unknown = {};
  try {
    specsJson = JSON.parse(String(formData.get("specsJson") || "{}"));
  } catch {
    return { success: false, message: "Thông số JSON không hợp lệ." };
  }

  const parsed = productSchema.safeParse({
    id: normalizeMaybeNumber(formData.get("id")),
    sku: formData.get("sku"),
    slug: formData.get("slug"),
    name: formData.get("name"),
    bladeType: formData.get("bladeType"),
    brandId: formData.get("brandId"),
    bladeMaterial: formData.get("bladeMaterial"),
    priceVnd: formData.get("priceVnd"),
    inStock: formData.get("inStock") === "true",
    stockQty: formData.get("stockQty"),
    description: formData.get("description"),
    specsJson: formData.get("specsJson"),
    diameterMm: normalizeMaybeNumber(formData.get("diameterMm")),
    boreMm: normalizeMaybeNumber(formData.get("boreMm")),
    thicknessMm: normalizeMaybeNumber(formData.get("thicknessMm")),
    teethCount: normalizeMaybeNumber(formData.get("teethCount")),
    lengthMm: normalizeMaybeNumber(formData.get("lengthMm")),
    widthMm: normalizeMaybeNumber(formData.get("widthMm")),
    tpi: String(formData.get("tpi") || "").trim() || undefined,
    cutMaterials: parseArray(formData, "cutMaterials"),
    imageUrls: parseArray(formData, "imageUrls")
  });

  if (!parsed.success) {
    return {
      success: false,
      message: "Dữ liệu sản phẩm không hợp lệ."
    };
  }

  try {
    if (parsed.data.id) {
      await updateAdminProduct(parsed.data.id, {
        ...parsed.data,
        specsJson: specsJson as Prisma.InputJsonValue
      });
    } else {
      await createAdminProduct({
        ...parsed.data,
        specsJson: specsJson as Prisma.InputJsonValue
      });
    }
    revalidatePath("/admin/san-pham");
    revalidatePath("/san-pham");
    return { success: true, message: "Đã lưu sản phẩm." };
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : "Không thể lưu sản phẩm."
    };
  }
}

export async function deleteProductAction(formData: FormData) {
  if (!(await isAdminAuthenticated())) return;
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) return;
  await deleteAdminProduct(id);
  revalidatePath("/admin/san-pham");
  revalidatePath("/san-pham");
}

export async function updateQuoteStatusAction(formData: FormData) {
  if (!(await isAdminAuthenticated())) return;
  const id = Number(formData.get("quoteId"));
  const status = String(formData.get("status")) as QuoteStatus;
  if (!Number.isInteger(id) || id <= 0) return;
  if (!Object.values(QuoteStatus).includes(status)) return;
  await updateQuoteStatus(id, status);
  revalidatePath("/admin/bao-gia");
}
