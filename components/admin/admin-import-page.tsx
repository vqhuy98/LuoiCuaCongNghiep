"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type ImportRowError = {
  rowNumber: number;
  column: string;
  message: string;
};

type ImportPreviewRow = {
  rowNumber: number;
  status: "NEW" | "UPDATE" | "INVALID";
  sku: string;
  name: string;
  slug: string;
  bladeType: string;
  brand: string;
  errors: ImportRowError[];
};

type ImportSummary = {
  totalRows: number;
  validRows: number;
  invalidRows: number;
  newProducts: number;
  updates: number;
};

type PreviewResponse = {
  summary: ImportSummary;
  previewRows: ImportPreviewRow[];
};

function statusVariant(status: ImportPreviewRow["status"]) {
  if (status === "INVALID") return "destructive" as const;
  if (status === "UPDATE") return "secondary" as const;
  return "default" as const;
}

async function downloadBlob(response: Response) {
  const disposition = response.headers.get("content-disposition") ?? "";
  const nameMatch = disposition.match(/filename=\"([^\"]+)\"/i);
  const filename = nameMatch?.[1] ?? "download.xlsx";
  const blob = await response.blob();
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(href);
}

export function AdminImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [busyAction, setBusyAction] = useState<"preview" | "commit" | "error" | null>(null);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const canCommit = useMemo(
    () => Boolean(file && preview && preview.summary.invalidRows === 0 && preview.summary.validRows > 0),
    [file, preview]
  );

  const summary = preview?.summary;

  async function uploadToJson(path: string) {
    if (!file) {
      setMessage({ type: "error", text: "Vui lòng chọn file .xlsx trước." });
      return null;
    }

    const formData = new FormData();
    formData.set("file", file);
    const response = await fetch(path, {
      method: "POST",
      body: formData
    });

    const json = (await response.json()) as { message?: string } & Partial<PreviewResponse>;
    if (!response.ok) {
      setMessage({ type: "error", text: json.message ?? "Thao tác thất bại." });
      return null;
    }
    return json;
  }

  async function handlePreview() {
    setBusyAction("preview");
    setMessage(null);
    try {
      const data = await uploadToJson("/admin/import/preview");
      if (!data || !data.summary || !data.previewRows) return;
      setPreview({
        summary: data.summary,
        previewRows: data.previewRows
      });
      setMessage({
        type: data.summary.invalidRows > 0 ? "error" : "success",
        text:
          data.summary.invalidRows > 0
            ? "Đã kiểm tra file. Vui lòng sửa các dòng lỗi trước khi import."
            : "File hợp lệ. Bạn có thể import ngay."
      });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleCommit() {
    setBusyAction("commit");
    setMessage(null);
    try {
      const data = await uploadToJson("/admin/import/commit");
      if (!data || !data.summary) return;
      setMessage({
        type: "success",
        text: `Import thành công: ${data.summary.validRows} dòng hợp lệ (${data.summary.newProducts} mới, ${data.summary.updates} cập nhật).`
      });
      setPreview({
        summary: data.summary,
        previewRows: preview?.previewRows ?? []
      });
    } finally {
      setBusyAction(null);
    }
  }

  async function handleDownloadTemplate() {
    setMessage(null);
    const response = await fetch("/admin/import/template");
    if (!response.ok) {
      setMessage({ type: "error", text: "Không thể tải template." });
      return;
    }
    await downloadBlob(response);
  }

  async function handleDownloadErrors() {
    if (!file) {
      setMessage({ type: "error", text: "Vui lòng chọn file trước." });
      return;
    }

    setBusyAction("error");
    setMessage(null);
    try {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/admin/import/error-report", {
        method: "POST",
        body: formData
      });
      if (!response.ok) {
        const json = (await response.json()) as { message?: string };
        setMessage({ type: "error", text: json.message ?? "Không thể tải file lỗi." });
        return;
      }
      await downloadBlob(response);
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-semibold text-slate-900">Import sản phẩm từ Excel</h1>
        <p className="mt-2 text-sm text-slate-600">
          Upload file <code>.xlsx</code>, kiểm tra lỗi trước, sau đó import vào database.
        </p>

        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
          <input
            type="file"
            accept=".xlsx"
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setPreview(null);
              setMessage(null);
            }}
            className="block w-full text-sm"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={handleDownloadTemplate}>
              Download Template (.xlsx)
            </Button>
            <Button type="button" onClick={handlePreview} disabled={!file || busyAction !== null}>
              {busyAction === "preview" ? "Đang kiểm tra..." : "Validate & Preview"}
            </Button>
            <Button type="button" onClick={handleCommit} disabled={!canCommit || busyAction !== null}>
              {busyAction === "commit" ? "Đang import..." : "Import Now"}
            </Button>
            {summary && summary.invalidRows > 0 ? (
              <Button type="button" variant="destructive" onClick={handleDownloadErrors} disabled={busyAction !== null}>
                {busyAction === "error" ? "Đang tạo..." : "Download Error Report (.xlsx)"}
              </Button>
            ) : null}
          </div>
        </div>

        {message ? (
          <p className={`mt-4 text-sm ${message.type === "success" ? "text-green-700" : "text-red-600"}`}>{message.text}</p>
        ) : null}
      </div>

      {summary ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
            <div className="text-slate-500">Total rows</div>
            <div className="text-lg font-semibold">{summary.totalRows}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
            <div className="text-slate-500">Valid rows</div>
            <div className="text-lg font-semibold text-green-700">{summary.validRows}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
            <div className="text-slate-500">Invalid rows</div>
            <div className="text-lg font-semibold text-red-600">{summary.invalidRows}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
            <div className="text-slate-500">New products</div>
            <div className="text-lg font-semibold">{summary.newProducts}</div>
          </div>
          <div className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
            <div className="text-slate-500">Updates</div>
            <div className="text-lg font-semibold">{summary.updates}</div>
          </div>
        </div>
      ) : null}

      {preview ? (
        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3">
            <h2 className="font-semibold text-slate-900">Preview (first 50 rows)</h2>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Row</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Brand</TableHead>
                <TableHead>Errors</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {preview.previewRows.map((row) => (
                <TableRow key={row.rowNumber}>
                  <TableCell>{row.rowNumber}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(row.status)}>{row.status}</Badge>
                  </TableCell>
                  <TableCell>{row.sku}</TableCell>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>{row.slug}</TableCell>
                  <TableCell>{row.bladeType}</TableCell>
                  <TableCell>{row.brand}</TableCell>
                  <TableCell className="max-w-xs text-xs text-red-600">
                    {row.errors.length > 0 ? row.errors.map((error) => `${error.column}: ${error.message}`).join(" | ") : "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : null}
    </div>
  );
}
