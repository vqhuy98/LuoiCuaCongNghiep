import { NextResponse } from "next/server";
import { isSupportedExcelFile, MAX_IMPORT_FILE_SIZE_BYTES } from "@/lib/import/productExcelImport";
import { isAdminAuthenticated } from "@/server/auth/adminAuth";

export async function requireAdminApiAuth() {
  if (await isAdminAuthenticated()) return null;
  return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
}

export async function parseUploadFile(request: Request) {
  const formData = await request.formData();
  const file = formData.get("file");
  if (!(file instanceof File)) {
    throw new Error("Vui lòng tải lên file .xlsx.");
  }
  if (!isSupportedExcelFile(file)) {
    throw new Error("Chỉ chấp nhận file .xlsx.");
  }
  if (file.size > MAX_IMPORT_FILE_SIZE_BYTES) {
    throw new Error("File vượt quá 5MB.");
  }
  return Buffer.from(await file.arrayBuffer());
}
