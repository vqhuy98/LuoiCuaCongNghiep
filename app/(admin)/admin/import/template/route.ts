import { NextResponse } from "next/server";
import { buildTemplateWorkbookBuffer } from "@/lib/import/productExcelImport";
import { requireAdminApiAuth } from "../_server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const unauthorizedResponse = await requireAdminApiAuth();
  if (unauthorizedResponse) return unauthorizedResponse;

  const buffer = buildTemplateWorkbookBuffer();
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": "attachment; filename=\"product-import-template.xlsx\"",
      "Cache-Control": "no-store"
    }
  });
}
