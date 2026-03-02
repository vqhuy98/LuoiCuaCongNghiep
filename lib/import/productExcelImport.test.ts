import test from "node:test";
import assert from "node:assert/strict";
import { BladeMaterial } from "@prisma/client";
import {
  ensureUniqueSlug,
  parseCutMaterialList,
  parseEnumValue,
  parseTpiWithAverage,
  slugifyVietnamese,
  validateRowForTests
} from "./productExcelImport";

test("slugify vietnamese and ensure unique slug", () => {
  const slug = slugifyVietnamese("Lưỡi cưa đĩa TCT 355mm");
  assert.equal(slug, "luoi-cua-dia-tct-355mm");

  const taken = new Set(["luoi-cua-dia-tct-355mm", "luoi-cua-dia-tct-355mm-2"]);
  const unique = ensureUniqueSlug("Lưỡi cưa đĩa TCT 355mm", taken);
  assert.equal(unique, "luoi-cua-dia-tct-355mm-3");
});

test("enum and cut material parsing", () => {
  assert.equal(parseEnumValue("bi metal", Object.values(BladeMaterial)), "BI_METAL");

  const parsedCutMaterials = parseCutMaterialList("steel, stainless, bad_token");
  assert.deepEqual(parsedCutMaterials.values, ["STEEL", "STAINLESS"]);
  assert.deepEqual(parsedCutMaterials.invalid, ["bad_token"]);
});

test("parse TPI to average", () => {
  const ratio = parseTpiWithAverage("10/14");
  assert.ok(ratio);
  assert.equal(ratio.raw, "10/14");
  assert.equal(ratio.avg, 12);

  const numeric = parseTpiWithAverage("8");
  assert.ok(numeric);
  assert.equal(numeric.avg, 8);

  assert.equal(parseTpiWithAverage("abc"), undefined);
});

test("row validation returns detailed errors", () => {
  const row = validateRowForTests({
    SKU: "",
    "Tên sản phẩm": "Lưỡi cưa vòng M42",
    Slug: "",
    "Loại lưỡi": "BAND",
    "Thương hiệu": "Lenox",
    "Vật liệu lưỡi": "BI_METAL",
    "Vật liệu cắt": "STEEL, STAINLESS",
    "Giá (VND)": 500000,
    "Tồn kho": "YES",
    "Số lượng tồn": 10,
    "Mô tả": "Mô tả ngắn",
    "Dài (mm)": 3607,
    "Rộng (mm)": 27,
    "Dày (mm)": 0.9,
    TPI: ""
  });

  const columns = row.errors.map((error) => error.column);
  assert.ok(columns.includes("SKU"));
  assert.ok(columns.includes("TPI"));
  assert.equal(row.status, "INVALID");
});
