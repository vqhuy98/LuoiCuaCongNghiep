import { BladeMaterial, BladeType, CutMaterial, QuoteStatus } from "@prisma/client";

export const formatVnd = (value: number | null | undefined) => {
  if (value === null || value === undefined || value <= 0) {
    return "Liên hệ";
  }
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0
  }).format(value);
};

export const bladeTypeLabel: Record<BladeType, string> = {
  BAND: "Lưỡi cưa vòng",
  CIRCULAR: "Lưỡi cưa đĩa"
};

export const bladeMaterialLabel: Record<BladeMaterial, string> = {
  HSS: "HSS",
  TCT: "TCT",
  BI_METAL: "Bi-Metal",
  CARBIDE: "Carbide"
};

export const cutMaterialLabel: Record<CutMaterial, string> = {
  STEEL: "Thép",
  STAINLESS: "Inox",
  ALUMINUM: "Nhôm",
  CAST_IRON: "Gang",
  WOOD: "Gỗ"
};

export const quoteStatusLabel: Record<QuoteStatus, string> = {
  NEW: "Mới",
  CONTACTED: "Đã liên hệ",
  QUOTED: "Đã gửi giá",
  WON: "Chốt đơn",
  LOST: "Thất bại"
};
