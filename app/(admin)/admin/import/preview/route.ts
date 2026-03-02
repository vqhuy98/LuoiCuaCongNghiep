import { NextResponse } from "next/server";
import { buildImportPreview } from "@/lib/import/productExcelImport";
import { parseUploadFile, requireAdminApiAuth } from "../_server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const unauthorizedResponse = await requireAdminApiAuth();
  if (unauthorizedResponse) return unauthorizedResponse;

  try {
    const buffer = await parseUploadFile(request);
    const preview = await buildImportPreview(buffer);
    return NextResponse.json({
      summary: preview.summary,
      previewRows: preview.previewRows
    });
  } catch (error) {
    return NextResponse.json(
      {
        message: error instanceof Error ? error.message : "Không thể đọc file Excel."
      },
      { status: 400 }
    );
  }
}
