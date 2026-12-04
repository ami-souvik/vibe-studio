"use client";

import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@polaris-frame/ui";
import { Input } from "@/components/ui/core";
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
      <DialogContent className="max-w-xl bg-background border border-[#2A2D3E] rounded-none p-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-6 py-5 bg-[#1A1D2B] border-b border-[#2A2D3E] border-l-[3px] border-l-[#F05722]">
          <DialogTitle className="text-xl font-black tracking-[-0.02em] text-[#F0F2FA]">
            {dialogTitle}
          </DialogTitle>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-1">
            Upload a CSV / XLSX file or sync from Google Sheets.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-5 space-y-5">
          {/* Tabs */}
          <div className="flex border-b border-[#2A2D3E]">
            {(["file", "sheets"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setTab(t);
                  reset();
                }}
                className={cn(
                  "flex items-center gap-2 px-5 py-2.5 text-[11px] font-black uppercase tracking-[0.15em] border-b-2 transition-colors",
                  tab === t
                    ? "border-[#F05722] text-[#F0F2FA]"
                    : "border-transparent text-[#5C6080] hover:text-[#9498B8]"
                )}
              >
                {t === "file" ? (
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                ) : (
                  <Link2 className="w-3.5 h-3.5" />
                )}
                {t === "file" ? "Upload File" : "Google Sheets"}
              </button>
            ))}
          </div>

          {/* File upload tab */}
          {tab === "file" && (
            <div className="space-y-4">
              {/* Download sample */}
              <div className="flex items-center justify-between p-3 bg-[#1A1D2B] border border-[#2A2D3E] rounded-xl">
                <div>
                  <p className="text-sm font-black text-[#F0F2FA]">Download Sample Template</p>
                  <p className="text-sm text-[#5C6080] mt-0.5">
                    Pre-filled with examples + Field Guide sheet
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleDownloadCSV}
                    className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#9498B8] hover:text-[#F0F2FA] transition-colors"
                  >
                    <Download className="w-3 h-3" /> CSV
                  </button>
                  <span className="text-[#363A52]">·</span>
                  <button
                    onClick={handleDownloadXLSX}
                    className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#F05722] hover:opacity-70 transition-opacity"
                  >
                    <Download className="w-3 h-3" /> XLSX
                  </button>
                </div>
              </div>

              {/* Drop zone */}
              <label
                className={cn(
                  "flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all",
                  loading
                    ? "border-[#363A52] opacity-60 pointer-events-none"
                    : "border-[#363A52] hover:border-[#F05722]/50 hover:bg-[#F05722]/5"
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
                  <Loader2 className="w-8 h-8 text-[#F05722] animate-spin" />
                ) : (
                  <Upload className="w-8 h-8 text-[#5C6080]" />
                )}
                <div className="text-center">
                  <p className="text-sm font-black text-[#F0F2FA]">
                    {loading ? "Parsing file…" : "Click to upload or drag & drop"}
                  </p>
                  <p className="text-[10px] text-[#5C6080] mt-1">CSV or XLSX · Max 5 MB</p>
                </div>
              </label>
            </div>
          )}

          {/* Google Sheets tab */}
          {tab === "sheets" && (
            <div className="space-y-4">
              <div className="p-4 bg-[#1A1D2B] border border-[#2A2D3E] rounded-xl space-y-2">
                <p className="text-sm font-black uppercase tracking-widest text-[#9498B8]">
                  Before syncing
                </p>
                <ol className="text-sm text-[#9498B8] space-y-1 list-decimal list-inside leading-relaxed">
                  <li>
                    Open your Google Sheet → <strong className="text-[#F0F2FA]">Share</strong> → set
                    to{" "}
                    <strong className="text-[#F0F2FA]">
                      &quot;Anyone with the link can view&quot;
                    </strong>
                  </li>
                  <li>
                    Make sure your sheet uses the same column headers as the{" "}
                    <button
                      onClick={handleDownloadCSV}
                      className="text-[#F05722] font-bold hover:opacity-70 underline"
                    >
                      sample template
                    </button>
                  </li>
                  <li>
                    To import a specific tab, click on that tab in your browser first so the URL
                    updates with <strong className="text-[#F0F2FA]">#gid=...</strong> at the end.
                  </li>
                  <li>Paste the sheet URL below and click Sync</li>
                </ol>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                  Google Sheets URL
                </p>
                <div className="flex gap-2">
                  <Input
                    value={sheetUrl}
                    onChange={(e) => setSheetUrl(e.target.value)}
                    placeholder="https://docs.google.com/spreadsheets/d/…"
                    className="flex-1 h-11 border-[#363A52] bg-[#212436]/30 focus:border-[#F05722] font-mono text-xs"
                    disabled={loading}
                  />
                  <button
                    onClick={handleSheetSync}
                    disabled={!sheetUrl.trim() || loading}
                    className={cn(
                      "flex items-center gap-2 px-4 h-11 text-[11px] font-black uppercase tracking-widest transition-all rounded",
                      sheetUrl.trim() && !loading
                        ? "bg-[#F05722] text-white hover:bg-[#d94e1e]"
                        : "bg-[#1A1D2B] text-[#5C6080] border border-[#2A2D3E] cursor-not-allowed"
                    )}
                  >
                    {loading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    {loading ? "Syncing…" : "Sync"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Parse result */}
          {result && (
            <div className="space-y-3">
              {/* Summary */}
              {result.items.length > 0 && (
                <div className="p-4 bg-green-500/5 border border-green-500/20 rounded-xl space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                    <p className="text-sm font-black text-[#F0F2FA]">
                      {result.items.length} items ready to import
                      {result.skipped > 0 && (
                        <span className="text-[#5C6080] font-normal text-xs ml-2">
                          ({result.skipped} rows skipped)
                        </span>
                      )}
                    </p>
                  </div>
                  {/* Category breakdown (Prices only) */}
                  {importType === "prices" && (
                    <div className="flex flex-wrap gap-2">
                      {categoryCount.map(([cat, count]) => {
                        const label = WORK_CATEGORIES.find((c) => c.value === cat)?.label || cat;
                        return (
                          <span
                            key={cat}
                            className="text-[9px] font-black uppercase tracking-widest px-2 py-1 bg-[#1A1D2B] border border-[#2A2D3E] text-[#9498B8] rounded"
                          >
                            {label} · {count}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Errors */}
              {result.errors.length > 0 && (
                <div className="border border-yellow-500/20 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setShowErrors((v) => !v)}
                    className="w-full flex items-center justify-between px-4 py-3 bg-yellow-500/5 hover:bg-yellow-500/10 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0" />
                      <p className="text-xs font-black text-yellow-300">
                        {result.errors.length} row{result.errors.length > 1 ? "s" : ""} had issues —
                        skipped
                      </p>
                    </div>
                    {showErrors ? (
                      <ChevronUp className="w-3.5 h-3.5 text-[#5C6080]" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-[#5C6080]" />
                    )}
                  </button>
                  {showErrors && (
                    <div className="px-4 pb-3 space-y-1 max-h-40 overflow-y-auto">
                      {result.errors.map((e, i) => (
                        <p key={i} className="text-[11px] text-[#9498B8]">
                          <span className="text-yellow-400 font-bold">Row {e.row}:</span>{" "}
                          {e.message}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {result.items.length === 0 && result.errors.length > 0 && (
                <p className="text-xs text-[#5C6080] text-center pt-2">
                  No valid items were found. Fix the errors above and try again.
                </p>
              )}

              {/* Merge mode */}
              {result.items.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                    Import Mode
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {(["replace", "merge"] as MergeMode[]).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setMergeMode(mode)}
                        className={cn(
                          "p-3 text-left border rounded-xl transition-all",
                          mergeMode === mode
                            ? "border-[#F05722] bg-[#F05722]/5"
                            : "border-[#2A2D3E] bg-[#1A1D2B] hover:border-[#363A52]"
                        )}
                      >
                        <p
                          className={cn(
                            "text-xs font-black",
                            mergeMode === mode ? "text-[#F05722]" : "text-[#F0F2FA]"
                          )}
                        >
                          {mode === "replace" ? "Replace All" : "Merge"}
                        </p>
                        <p className="text-[10px] text-[#5C6080] mt-0.5">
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

        <DialogFooter className="px-6 py-4 border-t border-[#2A2D3E] flex items-center justify-end gap-3">
          <Button
            variant="ghost"
            onClick={() => {
              onOpenChange(false);
              reset();
            }}
            className="text-[#9498B8]"
          >
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={!result || result.items.length === 0}
            className="bg-[#F05722] text-white font-black uppercase tracking-[0.12em] min-w-[160px]"
          >
            <Upload className="w-4 h-4" />
            {mergeMode === "replace" ? "Replace List" : "Merge Into List"} (
            {result?.items.length ?? 0})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
