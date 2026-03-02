import { QuoteStatus } from "@prisma/client";
import { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatVnd, quoteStatusLabel } from "@/lib/catalog/format";
import { listQuotes } from "@/lib/db/quotes";
import { updateQuoteStatusAction } from "@/server/actions/adminActions";
import { requireAdminAuth } from "@/server/auth/adminAuth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin - Yêu cầu báo giá"
};

export default async function AdminQuotePage() {
  await requireAdminAuth();
  const quotes = await listQuotes();

  return (
    <AdminShell>
      <h1 className="mb-4 text-2xl font-bold text-slate-900">Yêu cầu báo giá</h1>
      <div className="space-y-4">
        {quotes.map((quote) => (
          <div key={quote.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-semibold text-slate-900">
                  {quote.code} - {quote.companyName}
                </h2>
                <p className="text-sm text-slate-600">
                  {quote.contactName} | {quote.phone} | {quote.email || "Không có email"}
                </p>
                <p className="text-xs text-slate-500">{new Date(quote.createdAt).toLocaleString("vi-VN")}</p>
              </div>
              <form action={updateQuoteStatusAction} className="flex items-center gap-2">
                <input type="hidden" name="quoteId" value={quote.id} />
                <select name="status" defaultValue={quote.status} className="h-9 rounded-md border border-input bg-white px-2 text-sm">
                  {Object.values(QuoteStatus).map((status) => (
                    <option key={status} value={status}>
                      {quoteStatusLabel[status]}
                    </option>
                  ))}
                </select>
                <Button type="submit" size="sm" variant="outline">
                  Cập nhật
                </Button>
              </form>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sản phẩm</TableHead>
                  <TableHead>SL</TableHead>
                  <TableHead>Đơn giá snapshot</TableHead>
                  <TableHead>Thành tiền</TableHead>
                  <TableHead>Ghi chú</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quote.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.productNameSnapshot}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>{formatVnd(item.priceVndSnapshot)}</TableCell>
                    <TableCell>{formatVnd(item.priceVndSnapshot * item.quantity)}</TableCell>
                    <TableCell>{item.note || "-"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
