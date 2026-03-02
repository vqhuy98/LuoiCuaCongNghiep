import { NextResponse } from "next/server";
import { buildErrorReportWorkbookBuffer, buildImportPreview } from "@/lib/import/productExcelImport";
import { parseUploadFile, requireAdminApiAuth } from "../_server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const unauthorizedResponse = await requireAdminApiAuth();
  if (unauthorizedResponse) return unauthorizedResponse;

  try {
    const buffer = await parseUploadFile(request);
    const preview = await buildImportPreview(buffer);
    const reportBuffer = buildErrorReportWorkbookBuffer(preview.rows);

    return new NextResponse(reportBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": "attachment; filename=\"product-import-errors.xlsx\"",
        "Cache-Control": "no-store"
      }
    });
  } catch (error) {
    return NextResponse.json(
      {
        message: error instanceof Error ? error.message : "Không thể tạo file lỗi."
      },
      { status: 400 }
    );
  }
}
