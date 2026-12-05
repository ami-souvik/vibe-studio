"use client";

import { useState, useRef } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
  TableTab,
} from "@polaris-frame/ui";
import { cn } from "@/lib/utils";
import {
  parseFile,
  fetchGoogleSheet,
  downloadSampleCSV,
  downloadSampleXLSX,
  downloadMaterialSampleCSV,
  downloadMaterialSampleXLSX,
  downloadWarrantySampleCSV,
  downloadWarrantySampleXLSX,
  ParseResult,
} from "@/lib/master-list-import";
import { PriceListItem, WORK_CATEGORIES } from "@/lib/prices";
import {
  Upload,
  Link2,
  FileSpreadsheet,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Download,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

type Tab = "file" | "sheets";
type MergeMode = "replace" | "merge";

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (items: unknown[], mode: MergeMode) => void;
  importType?: "prices" | "materials" | "warranties";
}

export function ImportDialog({
  open,
  onOpenChange,
  onImport,
  importType = "prices",
}: ImportDialogProps) {
  const [tab, setTab] = useState<Tab>("file");
  const [sheetUrl, setSheetUrl] = useState("");
  const [result, setResult] = useState<ParseResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [mergeMode, setMergeMode] = useState<MergeMode>("replace");
  const [showErrors, setShowErrors] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const reset = () => {
    setResult(null);
    setLoading(false);
    setShowErrors(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await parseFile(file, importType);
      setResult(res);
    } catch (err) {
      console.error(err);
      setResult({
        items: [],
        errors: [{ row: 0, message: "Failed to parse file. Make sure it's a valid CSV or XLSX." }],
        skipped: 0,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSheetSync = async () => {
    if (!sheetUrl.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetchGoogleSheet(sheetUrl.trim(), importType);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = () => {
    if (!result || result.items.length === 0) return;
    onImport(result.items, mergeMode);
    onOpenChange(false);
    reset();
  };

  const categoryCount =
    result && importType === "prices"
      ? Object.entries(
          result.items.reduce(
            (acc: Record<string, number>, item: unknown) => {
              const cat = (item as PriceListItem).category;
              acc[cat] = (acc[cat] || 0) + 1;
              return acc;
            },
            {} as Record<string, number>
          )
        )
      : [];

  const handleDownloadCSV = () => {
    if (importType === "materials") downloadMaterialSampleCSV();
    else if (importType === "warranties") downloadWarrantySampleCSV();
    else downloadSampleCSV();
  };

  const handleDownloadXLSX = () => {
    if (importType === "materials") downloadMaterialSampleXLSX();
    else if (importType === "warranties") downloadWarrantySampleXLSX();
    else downloadSampleXLSX();
  };

  const dialogTitle =
    importType === "materials"
      ? "Import Material Details"
      : importType === "warranties"
        ? "Import Warranty Details"
        : "Import Price List";

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) reset();
        onOpenChange(v);
      }}
    >
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{dialogTitle}</DialogTitle>
          <DialogDescription>
            Upload a CSV / XLSX file or sync from Google Sheets.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex gap-1.5 border-b border-black/8 pb-2.5">
            {(["file", "sheets"] as Tab[]).map((t) => (
              <TableTab
                key={t}
                active={tab === t}
                onClick={() => {
                  setTab(t);
                  reset();
                }}
                className="inline-flex items-center gap-1.5"
              >
                {t === "file" ? (
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                ) : (
                  <Link2 className="h-3.5 w-3.5" />
                )}
                {t === "file" ? "Upload File" : "Google Sheets"}
              </TableTab>
            ))}
          </div>

          {tab === "file" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-black/8 bg-[#f7f7f7] p-3">
                <div>
                  <p className="m-0 text-[13px] font-semibold text-[#101010]">
                    Download Sample Template
                  </p>
                  <p className="m-0 mt-0.5 text-xs text-[#616161]">
                    Pre-filled with examples + Field Guide sheet
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="secondary" size="sm" onClick={handleDownloadCSV}>
                    <Download className="h-3 w-3" /> CSV
                  </Button>
                  <Button variant="secondary" size="sm" onClick={handleDownloadXLSX}>
                    <Download className="h-3 w-3" /> XLSX
                  </Button>
                </div>
              </div>

              <label
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-black/15 bg-[#fafafa] p-8 transition-colors hover:bg-[#f2f2f2]",
                  loading && "pointer-events-none opacity-60"
                )}
              >
                <input
                  ref={fileRef}
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  className="hidden"
                  onChange={handleFileChange}
                  disabled={loading}
                />
                {loading ? (
                  <Loader2 className="h-7 w-7 animate-spin text-[#101010]" />
                ) : (
                  <Upload className="h-7 w-7 text-[#616161]" />
                )}
                <div className="text-center">
                  <p className="m-0 text-[13px] font-semibold text-[#101010]">
                    {loading ? "Parsing file…" : "Click to upload or drag & drop"}
                  </p>
                  <p className="m-0 mt-1 text-xs text-[#616161]">CSV or XLSX · Max 5 MB</p>
                </div>
              </label>
            </div>
          )}

          {tab === "sheets" && (
            <div className="space-y-4">
              <div className="space-y-2 rounded-xl border border-black/8 bg-[#f7f7f7] p-4">
                <p className="m-0 text-xs font-semibold uppercase tracking-wider text-[#616161]">
                  Before syncing
                </p>
                <ol className="m-0 list-inside list-decimal space-y-1 text-xs leading-relaxed text-[#616161]">
                  <li>
                    Open your Google Sheet → <strong className="text-[#101010]">Share</strong> → set
                    to{" "}
                    <strong className="text-[#101010]">
                      &quot;Anyone with the link can view&quot;
                    </strong>
                  </li>
                  <li>
                    Make sure your sheet uses the same column headers as the{" "}
                    <button
                      type="button"
                      onClick={handleDownloadCSV}
                      className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-[#005bd3] underline"
                    >
                      sample template
                    </button>
                  </li>
                  <li>
                    To import a specific tab, click on that tab in your browser first so the URL
                    updates with <strong className="text-[#101010]">#gid=...</strong> at the end.
                  </li>
                  <li>Paste the sheet URL below and click Sync</li>
                </ol>
              </div>

              <Field label="Google Sheets URL">
                <div className="flex gap-2">
                  <Input
                    value={sheetUrl}
                    onChange={(e) => setSheetUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/…"
                    className="flex-1 font-mono text-xs"
                    disabled={loading}
                  />
                  <Button
                    variant="primary"
                    onClick={handleSheetSync}
                    disabled={!sheetUrl.trim() || loading}
                  >
                    {loading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="h-3.5 w-3.5" />
                    )}
                    {loading ? "Syncing…" : "Sync"}
                  </Button>
                </div>
              </Field>
            </div>
          )}

          {result && (
            <div className="space-y-3">
              {result.items.length > 0 && (
                <div className="space-y-2.5 rounded-xl border border-[#166534]/20 bg-[#dcfce7]/40 p-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#166534]" />
                    <p className="m-0 text-[13px] font-semibold text-[#101010]">
                      {result.items.length} items ready to import
                      {result.skipped > 0 && (
                        <span className="ml-2 text-xs font-normal text-[#616161]">
                          ({result.skipped} rows skipped)
                        </span>
                      )}
                    </p>
                  </div>
                  {importType === "prices" && (
                    <div className="flex flex-wrap gap-1.5">
                      {categoryCount.map(([cat, count]) => {
                        const label = WORK_CATEGORIES.find((c) => c.value === cat)?.label || cat;
                        return (
                          <span
                            key={cat}
                            className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#303030] shadow-xs"
                          >
                            {label} · {count}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {result.errors.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-[#92400e]/25 bg-[#fef3c7]/50">
                  <button
                    type="button"
                    onClick={() => setShowErrors((v) => !v)}
                    className="flex w-full cursor-pointer items-center justify-between border-0 bg-transparent px-4 py-3 text-left"
                  >
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#92400e]" />
                      <p className="m-0 text-xs font-semibold text-[#92400e]">
                        {result.errors.length} row{result.errors.length > 1 ? "s" : ""} had issues —
                        skipped
                      </p>
                    </div>
                    {showErrors ? (
                      <ChevronUp className="h-3.5 w-3.5 text-[#92400e]" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 text-[#92400e]" />
                    )}
                  </button>
                  {showErrors && (
                    <div className="max-h-40 space-y-1 overflow-y-auto px-4 pb-3">
                      {result.errors.map((e, i) => (
                        <p key={i} className="m-0 text-xs text-[#616161]">
                          <span className="font-semibold text-[#92400e]">Row {e.row}:</span>{" "}
                          {e.message}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {result.items.length === 0 && result.errors.length > 0 && (
                <p className="pt-2 text-center text-xs text-[#616161]">
                  No valid items were found. Fix the errors above and try again.
                </p>
              )}

              {result.items.length > 0 && (
                <div className="space-y-2">
                  <p className="m-0 text-xs font-medium text-[#101010]">Import Mode</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(["replace", "merge"] as MergeMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setMergeMode(mode)}
                        className={cn(
                          "cursor-pointer rounded-xl border p-3 text-left transition-all",
                          mergeMode === mode
                            ? "border-[#1a1a1a] bg-[#f7f7f7]"
                            : "border-black/10 bg-white hover:bg-[#fafafa]"
                        )}
                      >
                        <p className="m-0 text-xs font-semibold text-[#101010]">
                          {mode === "replace" ? "Replace All" : "Merge"}
                        </p>
                        <p className="m-0 mt-0.5 text-[11px] text-[#616161]">
                          {mode === "replace"
                            ? "Replaces your entire current list with the imported data"
                            : "Appends imported items to your existing list (may create duplicates)"}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="border-t border-black/8 pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              onOpenChange(false);
              reset();
            }}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleImport}
            disabled={!result || result.items.length === 0}
          >
            <Upload className="h-4 w-4" />
            {mergeMode === "replace" ? "Replace List" : "Merge Into List"} (
            {result?.items.length ?? 0})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
