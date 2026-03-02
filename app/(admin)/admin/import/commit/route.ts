import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { commitImport } from "@/lib/import/productExcelImport";
import { parseUploadFile, requireAdminApiAuth } from "../_server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const unauthorizedResponse = await requireAdminApiAuth();
  if (unauthorizedResponse) return unauthorizedResponse;

  try {
    const buffer = await parseUploadFile(request);
    const result = await commitImport(buffer);

    console.info("[admin-import] commit", {
      totalRows: result.summary.totalRows,
      validRows: result.summary.validRows,
      invalidRows: result.summary.invalidRows,
      created: result.created,
      updated: result.updated
    });

    revalidatePath("/admin/san-pham");
    revalidatePath("/san-pham");

    return NextResponse.json({
      message: "Import thành công.",
      summary: result.summary,
      created: result.created,
      updated: result.updated
    });
  } catch (error) {
    return NextResponse.json(
      {
        message: error instanceof Error ? error.message : "Import thất bại."
      },
      { status: 400 }
    );
  }
}
