import { BladeMaterial, BladeType, CutMaterial, Prisma } from "@prisma/client";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma/client";

export const MAX_IMPORT_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export const IMPORT_HEADERS = [
  "SKU",
  "Tên sản phẩm",
  "Slug",
  "Loại lưỡi",
  "Thương hiệu",
  "Vật liệu lưỡi",
  "Vật liệu cắt",
  "Giá (VND)",
  "Tồn kho",
  "Số lượng tồn",
  "Mô tả",
  "D (mm)",
  "d (mm)",
  "T (mm)",
  "Số răng",
  "Dài (mm)",
  "Rộng (mm)",
  "Dày (mm)",
  "TPI",
  "Ảnh 1 URL",
  "Ảnh 2 URL",
  "Specs JSON"
] as const;

export type ImportHeader = (typeof IMPORT_HEADERS)[number];

export type ImportRowStatus = "NEW" | "UPDATE" | "INVALID";

export type ImportRowError = {
  rowNumber: number;
  column: ImportHeader | "SYSTEM";
  message: string;
};

type ImportDbClient = typeof prisma | Prisma.TransactionClient;

const BLADE_TYPES = Object.values(BladeType) as BladeType[];
const BLADE_MATERIALS = Object.values(BladeMaterial) as BladeMaterial[];
const CUT_MATERIALS = Object.values(CutMaterial) as CutMaterial[];

type ExistingProductRef = {
  id: number;
  sku: string;
  slug: string;
  specsJson: Prisma.JsonValue;
};

type ParsedTpi = {
  raw: string;
  avg: number;
};

type ParsedRow = {
  rowNumber: number;
  originalValues: Record<ImportHeader, string | number | boolean | null>;
  sku: string;
  name: string;
  slugInput?: string;
  bladeType?: BladeType;
  brandName: string;
  bladeMaterial?: BladeMaterial;
  cutMaterials: CutMaterial[];
  priceVnd: number | null;
  inStock?: boolean;
  stockQty: number | null;
  description: string;
  diameterMm: number | null;
  boreMm: number | null;
  thicknessMm: number | null;
  teethCount: number | null;
  lengthMm: number | null;
  widthMm: number | null;
  tpi?: ParsedTpi;
  imageUrls: string[];
  specsJson?: Record<string, unknown>;
  errors: ImportRowError[];
  match?: ExistingProductRef;
  finalSlug?: string;
  status: ImportRowStatus;
};

export type ImportPreviewRow = {
  rowNumber: number;
  status: ImportRowStatus;
  sku: string;
  name: string;
  slug: string;
  bladeType: string;
  brand: string;
  errors: ImportRowError[];
};

export type ImportSummary = {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  newProducts: number;
  updates: number;
};

export type ImportPreviewResult = {
  summary: ImportSummary;
  previewRows: ImportPreviewRow[];
  rows: ParsedRow[];
};

export type CommitResult = {
  summary: ImportSummary;
  created: number;
  updated: number;
};

export function slugifyVietnamese(input: string) {
  return input
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ensureUniqueSlug(baseSlug: string, takenSlugs: Set<string>) {
  const normalizedBase = slugifyVietnamese(baseSlug);
  const fallback = normalizedBase || "san-pham";
  if (!takenSlugs.has(fallback)) return fallback;

  let suffix = 2;
  while (true) {
    const candidate = `${fallback}-${suffix}`;
    if (!takenSlugs.has(candidate)) return candidate;
    suffix += 1;
  }
}

export function parseEnumValue<T extends string>(input: unknown, values: readonly T[]) {
  const normalized = normalizeEnumToken(input);
  return values.find((value) => value === normalized);
}

export function parseCutMaterialList(input: unknown) {
  const raw = normalizeString(input);
  if (!raw) {
    return { values: [] as CutMaterial[], invalid: [] as string[] };
  }

  const values: CutMaterial[] = [];
  const invalid: string[] = [];
  const seen = new Set<string>();

  for (const part of raw.split(",")) {
    const token = normalizeEnumToken(part);
    if (!token) continue;
    if (seen.has(token)) continue;
    seen.add(token);
    if (CUT_MATERIALS.includes(token as CutMaterial)) {
      values.push(token as CutMaterial);
    } else {
      invalid.push(part.trim());
    }
  }

  return { values, invalid };
}

export function parseInStockValue(input: unknown) {
  const value = normalizeEnumToken(input);
  if (!value) return undefined;
  if (["YES", "Y", "TRUE", "1"].includes(value)) return true;
  if (["NO", "N", "FALSE", "0"].includes(value)) return false;
  return undefined;
}

export function parseTpiWithAverage(input: unknown): ParsedTpi | undefined {
  const raw = normalizeString(input);
  if (!raw) return undefined;

  const normalized = raw.replace(/\s+/g, "");
  if (/^\d+(\.\d+)?$/.test(normalized)) {
    const value = Number(normalized);
    if (value > 0) {
      return { raw: normalized, avg: value };
    }
    return undefined;
  }

  const ratioMatch = normalized.match(/^(\d+(\.\d+)?)\/(\d+(\.\d+)?)$/);
  if (!ratioMatch) return undefined;

  const left = Number(ratioMatch[1]);
  const right = Number(ratioMatch[3]);
  if (left <= 0 || right <= 0) return undefined;

  return {
    raw: `${ratioMatch[1]}/${ratioMatch[3]}`,
    avg: Number(((left + right) / 2).toFixed(3))
  };
}

function normalizeString(input: unknown) {
  if (input === null || input === undefined) return "";
  return String(input).trim();
}

function normalizeEnumToken(input: unknown) {
  return normalizeString(input).toUpperCase().replace(/\s+/g, "_").replace(/-/g, "_");
}

function parseNumber(input: unknown) {
  if (typeof input === "number") {
    return Number.isFinite(input) ? input : undefined;
  }

  const raw = normalizeString(input);
  if (!raw) return undefined;

  const compact = raw.replace(/\s/g, "");
  const viNumberPattern = /^-?\d{1,3}(\.\d{3})*(,\d+)?$/;
  let normalized = compact;

  if (viNumberPattern.test(compact)) {
    normalized = compact.replace(/\./g, "").replace(",", ".");
  } else {
    normalized = compact.replace(/,/g, "");
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function parseOptionalJsonObject(input: unknown) {
  const raw = normalizeString(input);
  if (!raw) return { value: undefined as Record<string, unknown> | undefined };

  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return { value: parsed as Record<string, unknown> };
    }
    return { error: "Phải là JSON object." };
  } catch {
    return { error: "JSON không hợp lệ." };
  }
}

function parseUrl(input: unknown) {
  const value = normalizeString(input);
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return undefined;
    return value;
  } catch {
    return undefined;
  }
}

function parseExcelRows(buffer: Buffer) {
  const workbook = XLSX.read(buffer, { type: "buffer", cellDates: false });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error("Không tìm thấy sheet dữ liệu.");
  }
  const sheet = workbook.Sheets[firstSheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    raw: true,
    blankrows: false
  });
  if (matrix.length === 0) {
    throw new Error("File Excel rỗng.");
  }

  const headerRow = (matrix[0] ?? []).map((item) => normalizeString(item));
  const missingHeaders = IMPORT_HEADERS.filter((header) => !headerRow.includes(header));
  if (missingHeaders.length > 0) {
    throw new Error(`Thiếu cột bắt buộc: ${missingHeaders.join(", ")}`);
  }

  const headerIndex = new Map<ImportHeader, number>();
  for (const header of IMPORT_HEADERS) {
    headerIndex.set(header, headerRow.indexOf(header));
  }

  const rows: Array<{ rowNumber: number; values: Record<ImportHeader, string | number | boolean | null> }> = [];
  for (let i = 1; i < matrix.length; i += 1) {
    const row = matrix[i] ?? [];
    const values = {} as Record<ImportHeader, string | number | boolean | null>;
    let hasData = false;

    for (const header of IMPORT_HEADERS) {
      const index = headerIndex.get(header);
      const rawValue = typeof index === "number" && index >= 0 ? row[index] : undefined;
      const value =
        rawValue === undefined || rawValue === null
          ? ""
          : typeof rawValue === "string" || typeof rawValue === "number" || typeof rawValue === "boolean"
            ? rawValue
            : String(rawValue);
      values[header] = value;
      if (normalizeString(value) !== "") {
        hasData = true;
      }
    }

    if (!hasData) continue;
    rows.push({
      rowNumber: i + 1,
      values
    });
  }

  return rows;
}

function parseRows(rows: Array<{ rowNumber: number; values: Record<ImportHeader, string | number | boolean | null> }>) {
  return rows.map((row): ParsedRow => {
    const sku = normalizeString(row.values.SKU).toUpperCase();
    const name = normalizeString(row.values["Tên sản phẩm"]);
    const slugInputRaw = normalizeString(row.values.Slug);
    const slugInput = slugInputRaw ? slugifyVietnamese(slugInputRaw) : undefined;
    const bladeType = parseEnumValue(row.values["Loại lưỡi"], BLADE_TYPES);
    const bladeMaterial = parseEnumValue(row.values["Vật liệu lưỡi"], BLADE_MATERIALS);
    const brandName = normalizeString(row.values["Thương hiệu"]);
    const cutMaterials = parseCutMaterialList(row.values["Vật liệu cắt"]);
    const inStock = parseInStockValue(row.values["Tồn kho"]);
    const tpi = parseTpiWithAverage(row.values.TPI);

    const priceRaw = parseNumber(row.values["Giá (VND)"]);
    const stockQtyRaw = parseNumber(row.values["Số lượng tồn"]);
    const diameterRaw = parseNumber(row.values["D (mm)"]);
    const boreRaw = parseNumber(row.values["d (mm)"]);
    const thicknessRaw = parseNumber(row.values["T (mm)"]);
    const teethRaw = parseNumber(row.values["Số răng"]);
    const lengthRaw = parseNumber(row.values["Dài (mm)"]);
    const widthRaw = parseNumber(row.values["Rộng (mm)"]);
    const thicknessBandRaw = parseNumber(row.values["Dày (mm)"]);

    const specsParsed = parseOptionalJsonObject(row.values["Specs JSON"]);
    const image1 = parseUrl(row.values["Ảnh 1 URL"]);
    const image2 = parseUrl(row.values["Ảnh 2 URL"]);

    const errors: ImportRowError[] = [];

    const addError = (column: ImportHeader, message: string) => {
      errors.push({ rowNumber: row.rowNumber, column, message });
    };

    if (!sku) addError("SKU", "SKU là bắt buộc.");
    if (!name) addError("Tên sản phẩm", "Tên sản phẩm là bắt buộc.");
    if (!slugInputRaw && !name) addError("Slug", "Không thể tạo slug khi thiếu tên sản phẩm.");
    if (slugInputRaw && !slugInput) addError("Slug", "Slug không hợp lệ.");
    if (!bladeType) addError("Loại lưỡi", "Giá trị phải là CIRCULAR hoặc BAND.");
    if (!brandName) addError("Thương hiệu", "Thương hiệu là bắt buộc.");
    if (!bladeMaterial) addError("Vật liệu lưỡi", "Giá trị không hợp lệ.");

    if (cutMaterials.values.length === 0) {
      addError("Vật liệu cắt", "Cần ít nhất 1 vật liệu cắt hợp lệ.");
    }
    for (const invalid of cutMaterials.invalid) {
      addError("Vật liệu cắt", `Vật liệu không hợp lệ: ${invalid}`);
    }

    if (priceRaw !== undefined && (!Number.isInteger(priceRaw) || priceRaw < 0)) {
      addError("Giá (VND)", "Giá phải là số nguyên >= 0.");
    }

    if (inStock === undefined) {
      addError("Tồn kho", "Chỉ chấp nhận YES/NO (hoặc Y/N, TRUE/FALSE).");
    }

    if (stockQtyRaw !== undefined && (!Number.isInteger(stockQtyRaw) || stockQtyRaw < 0)) {
      addError("Số lượng tồn", "Số lượng tồn phải là số nguyên >= 0.");
    }

    if (bladeType === BladeType.CIRCULAR) {
      if (diameterRaw === undefined || !Number.isInteger(diameterRaw) || diameterRaw <= 0) {
        addError("D (mm)", "Bắt buộc, số nguyên > 0 cho lưỡi CIRCULAR.");
      }
      if (boreRaw === undefined || boreRaw <= 0) {
        addError("d (mm)", "Bắt buộc, số > 0 cho lưỡi CIRCULAR.");
      }
      if (thicknessRaw === undefined || thicknessRaw <= 0) {
        addError("T (mm)", "Bắt buộc, số > 0 cho lưỡi CIRCULAR.");
      }
      if (teethRaw === undefined || !Number.isInteger(teethRaw) || teethRaw <= 0) {
        addError("Số răng", "Bắt buộc, số nguyên > 0 cho lưỡi CIRCULAR.");
      }
    }

    if (bladeType === BladeType.BAND) {
      if (lengthRaw === undefined || !Number.isInteger(lengthRaw) || lengthRaw <= 0) {
        addError("Dài (mm)", "Bắt buộc, số nguyên > 0 cho lưỡi BAND.");
      }
      if (widthRaw === undefined || !Number.isInteger(widthRaw) || widthRaw <= 0) {
        addError("Rộng (mm)", "Bắt buộc, số nguyên > 0 cho lưỡi BAND.");
      }
      if (thicknessBandRaw === undefined || thicknessBandRaw <= 0) {
        addError("Dày (mm)", "Bắt buộc, số > 0 cho lưỡi BAND.");
      }
      if (!tpi) {
        addError("TPI", "Bắt buộc với BAND. Chấp nhận 4/6, 10/14 hoặc số.");
      }
    }

    if (normalizeString(row.values["Ảnh 1 URL"]) && !image1) {
      addError("Ảnh 1 URL", "URL không hợp lệ.");
    }
    if (normalizeString(row.values["Ảnh 2 URL"]) && !image2) {
      addError("Ảnh 2 URL", "URL không hợp lệ.");
    }
    if (specsParsed.error) {
      addError("Specs JSON", specsParsed.error);
    }

    return {
      rowNumber: row.rowNumber,
      originalValues: row.values,
      sku,
      name,
      slugInput,
      bladeType,
      brandName,
      bladeMaterial,
      cutMaterials: cutMaterials.values,
      priceVnd: priceRaw === undefined ? null : priceRaw,
      inStock,
      stockQty: stockQtyRaw === undefined ? null : stockQtyRaw,
      description: normalizeString(row.values["Mô tả"]),
      diameterMm: diameterRaw === undefined ? null : diameterRaw,
      boreMm: boreRaw === undefined ? null : boreRaw,
      thicknessMm:
        bladeType === BladeType.BAND ? (thicknessBandRaw === undefined ? null : thicknessBandRaw) : thicknessRaw ?? null,
      teethCount: teethRaw === undefined ? null : teethRaw,
      lengthMm: lengthRaw === undefined ? null : lengthRaw,
      widthMm: widthRaw === undefined ? null : widthRaw,
      tpi,
      imageUrls: [image1, image2].filter((value): value is string => Boolean(value)).slice(0, 2),
      specsJson: specsParsed.value,
      errors,
      status: "INVALID"
    };
  });
}

function toSpecsObject(input: Prisma.JsonValue | undefined) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  return { ...(input as Record<string, unknown>) };
}

export function validateRowForTests(input: Partial<Record<ImportHeader, unknown>>) {
  const values = {} as Record<ImportHeader, string | number | boolean | null>;
  for (const header of IMPORT_HEADERS) {
    const value = input[header];
    values[header] =
      value === undefined || value === null
        ? ""
        : typeof value === "string" || typeof value === "number" || typeof value === "boolean"
          ? value
          : String(value);
  }

  return parseRows([{ rowNumber: 2, values }])[0];
}

async function attachDatabaseContext(rows: ParsedRow[], db: ImportDbClient) {
  const skuList = [...new Set(rows.map((row) => row.sku).filter(Boolean))];
  const slugInputList = [...new Set(rows.map((row) => row.slugInput).filter((slug): slug is string => Boolean(slug)))];

  const existingProducts = skuList.length || slugInputList.length
    ? await db.product.findMany({
        where: {
          OR: [
            ...(skuList.length > 0 ? [{ sku: { in: skuList } }] : []),
            ...(slugInputList.length > 0 ? [{ slug: { in: slugInputList } }] : [])
          ]
        },
        select: {
          id: true,
          sku: true,
          slug: true,
          specsJson: true
        }
      })
    : [];

  const existingBySku = new Map(existingProducts.map((item) => [item.sku, item]));
  const existingBySlug = new Map(existingProducts.map((item) => [item.slug, item]));

  const allDbSlugs = await db.product.findMany({
    select: { id: true, slug: true }
  });
  const dbSlugOwner = new Map(allDbSlugs.map((item) => [item.slug, item.id]));
  const assignedSlugs = new Map<string, number>();

  const skuRows = new Map<string, number[]>();
  for (const row of rows) {
    if (!row.sku) continue;
    const list = skuRows.get(row.sku) ?? [];
    list.push(row.rowNumber);
    skuRows.set(row.sku, list);
  }
  for (const row of rows) {
    const duplicates = row.sku ? skuRows.get(row.sku) : undefined;
    if (duplicates && duplicates.length > 1) {
      row.errors.push({
        rowNumber: row.rowNumber,
        column: "SKU",
        message: `SKU trùng trong file tại các dòng: ${duplicates.join(", ")}`
      });
    }
  }

  for (const row of rows) {
    const bySku = row.sku ? existingBySku.get(row.sku) : undefined;
    const bySlug = row.slugInput ? existingBySlug.get(row.slugInput) : undefined;
    if (bySku && bySlug && bySku.id !== bySlug.id) {
      row.errors.push({
        rowNumber: row.rowNumber,
        column: "Slug",
        message: "SKU và Slug đang trỏ đến 2 sản phẩm khác nhau."
      });
    }

    row.match = bySku ?? bySlug;

    if (row.slugInput) {
      row.finalSlug = row.slugInput;
    } else if (row.match) {
      row.finalSlug = row.match.slug;
    } else {
      const taken = new Set<string>([...dbSlugOwner.keys(), ...assignedSlugs.keys()]);
      row.finalSlug = ensureUniqueSlug(row.name, taken);
    }

    if (row.finalSlug) {
      const assignedAt = assignedSlugs.get(row.finalSlug);
      if (assignedAt && assignedAt !== row.rowNumber) {
        row.errors.push({
          rowNumber: row.rowNumber,
          column: "Slug",
          message: `Slug trùng với dòng ${assignedAt}.`
        });
      } else {
        assignedSlugs.set(row.finalSlug, row.rowNumber);
      }

      const dbOwnerId = dbSlugOwner.get(row.finalSlug);
      if (dbOwnerId && (!row.match || row.match.id !== dbOwnerId)) {
        row.errors.push({
          rowNumber: row.rowNumber,
          column: "Slug",
          message: "Slug đã tồn tại ở sản phẩm khác."
        });
      }
    }

    row.status = row.errors.length > 0 ? "INVALID" : row.match ? "UPDATE" : "NEW";
  }
}

export async function buildImportPreview(buffer: Buffer, db: ImportDbClient = prisma): Promise<ImportPreviewResult> {
  const excelRows = parseExcelRows(buffer);
  const rows = parseRows(excelRows);
  await attachDatabaseContext(rows, db);

  const summary: ImportSummary = {
    totalRows: rows.length,
    validRows: rows.filter((row) => row.status !== "INVALID").length,
    invalidRows: rows.filter((row) => row.status === "INVALID").length,
    newProducts: rows.filter((row) => row.status === "NEW").length,
    updates: rows.filter((row) => row.status === "UPDATE").length
  };

  return {
    summary,
    rows,
    previewRows: rows.slice(0, 50).map((row) => ({
      rowNumber: row.rowNumber,
      status: row.status,
      sku: row.sku,
      name: row.name,
      slug: row.finalSlug ?? "",
      bladeType: row.bladeType ?? "",
      brand: row.brandName,
      errors: row.errors
    }))
  };
}

function buildMergedSpecs(row: ParsedRow) {
  const existing = toSpecsObject(row.match?.specsJson);
  const merged = { ...existing };

  if (row.specsJson) {
    Object.assign(merged, row.specsJson);
  }

  if (row.bladeType === BladeType.BAND && row.tpi) {
    merged.tpiRaw = row.tpi.raw;
    merged.tpiAvg = row.tpi.avg;
  }

  return merged;
}

async function getOrCreateBrandId(
  db: ImportDbClient,
  brandName: string,
  cache: Map<string, number>
): Promise<number> {
  const cacheKey = brandName.toLowerCase();
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const existing = await db.brand.findFirst({
    where: { name: { equals: brandName, mode: "insensitive" } },
    select: { id: true }
  });
  if (existing) {
    cache.set(cacheKey, existing.id);
    return existing.id;
  }

  const baseSlug = slugifyVietnamese(brandName) || "brand";
  let slug = baseSlug;
  let suffix = 2;

  while (true) {
    try {
      const created = await db.brand.create({
        data: {
          name: brandName,
          slug
        },
        select: {
          id: true
        }
      });
      cache.set(cacheKey, created.id);
      return created.id;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        const conflict = await db.brand.findFirst({
          where: { name: { equals: brandName, mode: "insensitive" } },
          select: { id: true }
        });
        if (conflict) {
          cache.set(cacheKey, conflict.id);
          return conflict.id;
        }
        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
        continue;
      }
      throw error;
    }
  }
}

function toProductData(row: ParsedRow, brandId: number): Prisma.ProductUncheckedCreateInput {
  const isCircular = row.bladeType === BladeType.CIRCULAR;
  const isBand = row.bladeType === BladeType.BAND;

  return {
    sku: row.sku,
    slug: row.finalSlug ?? "",
    name: row.name,
    bladeType: row.bladeType as BladeType,
    brandId,
    bladeMaterial: row.bladeMaterial as BladeMaterial,
    priceVnd: row.priceVnd ?? 0,
    inStock: row.inStock ?? false,
    stockQty: row.stockQty ?? 0,
    description: row.description,
    specsJson: buildMergedSpecs(row) as Prisma.InputJsonValue,
    diameterMm: isCircular ? (row.diameterMm as number) : null,
    boreMm: isCircular ? (row.boreMm as number) : null,
    thicknessMm: row.thicknessMm,
    teethCount: isCircular ? (row.teethCount as number) : null,
    lengthMm: isBand ? (row.lengthMm as number) : null,
    widthMm: isBand ? (row.widthMm as number) : null,
    tpi: isBand ? row.tpi?.raw ?? null : null
  };
}

export async function commitImport(buffer: Buffer): Promise<CommitResult> {
  return prisma.$transaction(async (tx) => {
    const preview = await buildImportPreview(buffer, tx);
    if (preview.summary.invalidRows > 0) {
      throw new Error("File còn dòng không hợp lệ. Vui lòng sửa trước khi import.");
    }

    const validRows = preview.rows.filter((row) => row.status !== "INVALID");
    const brandCache = new Map<string, number>();
    let created = 0;
    let updated = 0;

    for (const row of validRows) {
      const brandId = await getOrCreateBrandId(tx, row.brandName, brandCache);
      const productData = toProductData(row, brandId);

      if (row.match) {
        await tx.product.update({
          where: { id: row.match.id },
          data: {
            ...productData,
            cutMaterials: {
              deleteMany: {},
              create: row.cutMaterials.map((cutMaterial) => ({ cutMaterial }))
            },
            images: {
              deleteMany: {},
              create: row.imageUrls.map((url, index) => ({
                url,
                alt: `${row.name} image ${index + 1}`,
                sortOrder: index + 1
              }))
            }
          }
        });
        updated += 1;
      } else {
        await tx.product.create({
          data: {
            ...productData,
            cutMaterials: {
              create: row.cutMaterials.map((cutMaterial) => ({ cutMaterial }))
            },
            images: {
              create: row.imageUrls.map((url, index) => ({
                url,
                alt: `${row.name} image ${index + 1}`,
                sortOrder: index + 1
              }))
            }
          }
        });
        created += 1;
      }
    }

    return {
      summary: preview.summary,
      created,
      updated
    };
  });
}

export function buildTemplateWorkbookBuffer() {
  const note =
    "Hướng dẫn: giữ nguyên tên cột. Vật liệu cắt phân tách bằng dấu phẩy. Tồn kho: YES/NO. TPI: 4/6 hoặc số.";
  const rows: Array<Array<string | number>> = [
    [...IMPORT_HEADERS],
    [
      "CIR-355-80T-INOX",
      "Lưỡi cưa đĩa TCT 355mm 80T Inox",
      "",
      "CIRCULAR",
      "Kanefusa",
      "TCT",
      "STAINLESS",
      1850000,
      "YES",
      18,
      "Lưỡi cưa inox cho máy cắt đĩa lạnh",
      355,
      25.4,
      2.8,
      80,
      "",
      "",
      "",
      "",
      "https://example.com/images/circular-1.jpg",
      "https://example.com/images/circular-2.jpg",
      "{\"series\":\"inox-cut\"}"
    ],
    [
      "BAND-3607-27-46",
      "Lưỡi cưa vòng Bi-Metal 3607x27x0.9 4/6",
      "",
      "BAND",
      "Lenox",
      "BI_METAL",
      "STEEL, STAINLESS",
      780000,
      "YES",
      22,
      "Pitch biến thiên cho thép hộp",
      "",
      "",
      "",
      "",
      3607,
      27,
      0.9,
      "4/6",
      "https://example.com/images/band-1.jpg",
      "",
      "{\"series\":\"M42\"}"
    ],
    [
      "BAND-5000-41-34",
      "Lưỡi cưa vòng Bi-Metal 5000x41x1.3 3/4",
      "luoi-cua-vong-5000-41-1-3-3-4",
      "BAND",
      "Bahco",
      "BI_METAL",
      "STEEL, CAST_IRON",
      "",
      "NO",
      0,
      "Hàng đặt trước",
      "",
      "",
      "",
      "",
      5000,
      41,
      1.3,
      "3/4",
      "",
      "",
      "{\"priority\":\"preorder\"}"
    ],
    [note]
  ];

  const sheet = XLSX.utils.aoa_to_sheet(rows);
  sheet["!cols"] = IMPORT_HEADERS.map((header) => ({
    wch: Math.max(14, header.length + 2)
  }));

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Import");
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
}

export function buildErrorReportWorkbookBuffer(rows: ParsedRow[]) {
  const outputHeaders = [...IMPORT_HEADERS, "Status", "Errors"];
  const outputRows = rows.map((row) => [
    ...IMPORT_HEADERS.map((header) => row.originalValues[header] ?? ""),
    row.status,
    row.errors.map((error) => `${error.column}: ${error.message}`).join(" | ")
  ]);

  const sheet = XLSX.utils.aoa_to_sheet([outputHeaders, ...outputRows]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, sheet, "Error Report");
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;
}

export function isSupportedExcelFile(file: File) {
  return file.name.toLowerCase().endsWith(".xlsx");
}
