"use client";

import { useState } from "react";
import { DocumentItem } from "@/types";
import { Button } from "shared";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/core";
import { FileText, Download, Plus, Loader2, Trash } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface DocumentSectionProps {
  documents: DocumentItem[];
  onUpdate: (docs: DocumentItem[]) => Promise<void>;
  title?: string;
  isUpdating?: boolean;
  className?: string;
}

export function DocumentSection({
  documents,
  onUpdate,
  title = "Documents",
  isUpdating,
  className,
}: DocumentSectionProps) {
  const [uploading, setUploading] = useState(false);

  const handleUploadTemp = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      // 1. Prepare FormData for server-side upload
      const formData = new FormData();
      formData.append("file", file);

      // 2. Direct upload to server endpoint
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData, // Browser automatically sets correct boundary and content-type
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to upload document");
      }

      const { key } = await res.json();

      // 3. Update documents list with the key returned from server
      const newDoc: DocumentItem = {
        id: crypto.randomUUID(),
        name: file.name,
        s3Key: key,
        uploadedAt: new Date().toISOString(),
      };

      await onUpdate([...documents, newDoc]);
      toast.success("Document uploaded successfully");
    } catch (error: unknown) {
      console.error("Upload error details:", error);
      const message = error instanceof Error ? error.message : "Failed to upload document";
      toast.error(message);
    } finally {
      setUploading(false);
      // Reset input
      e.target.value = "";
    }
  };

  const handleDownload = async (doc: DocumentItem) => {
    try {
      const res = await fetch(`/api/upload?key=${encodeURIComponent(doc.s3Key)}`);
      if (!res.ok) throw new Error("Failed to get download URL");
      const { url } = await res.json();

      // Open URL in new window to download/preview
      window.open(url, "_blank");
    } catch (e) {
      console.error(e);
      toast.error("Failed to download document");
    }
  };

  const handleDelete = async (docId: string) => {
    if (!confirm("Are you sure you want to remove this document?")) return;
    const newDocs = documents.filter((d) => d.id !== docId);
    await onUpdate(newDocs);
  };

  return (
    <Card
      className={cn(
        "rounded-[24px] border-[#2A2D3E] shadow-sm overflow-hidden bg-[#1A1D2B]",
        className
      )}
    >
      <CardHeader className="bg-[#212436]/50 border-b border-[#2A2D3E] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 py-5 px-6">
        <CardTitle className="text-sm font-bold flex items-center gap-2.5 text-[#F0F2FA]">
          <div className="p-2 rounded-lg bg-[#1A1D2B] border border-[#2A2D3E] shadow-sm">
            <FileText className="w-4 h-4 text-[#9498B8]" />
          </div>
          {title}
        </CardTitle>
        <div className="w-full sm:w-auto">
          <input
            type="file"
            id="doc-upload"
            className="hidden"
            onChange={handleUploadTemp}
            disabled={uploading || isUpdating}
          />
          <label htmlFor="doc-upload" className="block w-full sm:w-auto">
            <div
              className={cn(
                "cursor-pointer focus-visible:ring-2 focus-visible:ring-[var(--primary)]/50 aria-invalid:ring-[#F87171]/20 aria-invalid:border-[#F87171] border border-transparent font-medium text-sm inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 disabled:pointer-events-none disabled:opacity-40 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none shrink-0 [&_svg]:shrink-0 outline-none select-none",
                "px-3 py-1.5 gap-2 bg-[var(--primary)] text-white hover:opacity-90 shadow-none border-none",
                (uploading || isUpdating) && "opacity-50 pointer-events-none"
              )}
            >
              {uploading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              {uploading ? "Uploading..." : "Upload New"}
            </div>
          </label>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-slate-100">
          {documents.length === 0 && (
            <div className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-[#212436] border border-[#2A2D3E] flex items-center justify-center mx-auto mb-4">
                <FileText className="w-6 h-6 text-[#5C6080]" />
              </div>
              <p className="text-sm font-medium text-[#9498B8] font-serif italic">
                No documents uploaded yet.
              </p>
            </div>
          )}
          {documents.map((d: DocumentItem) => (
            <div
              key={d.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:bg-[#212436]/50 transition-colors"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-[#1A1D2B] border border-[#2A2D3E] flex items-center justify-center text-[#9498B8] shadow-sm group-hover:border-[#363A52] transition-colors">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 truncate pr-2" title={d.name}>
                    {d.name}
                  </p>
                  <p className="text-[10px] text-[#9498B8] uppercase font-bold tracking-wider mt-1 flex items-center gap-2">
                    <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                    {new Date(d.uploadedAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:opacity-0 sm:group-hover:opacity-100 transition-all sm:translate-x-2 sm:group-hover:translate-x-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 sm:flex-none h-9 rounded-full border-[#363A52] text-[#9498B8] hover:text-[#F0F2FA] hover:bg-[#1A1D2B] hover:border-slate-300 text-[10px] uppercase font-bold tracking-widest px-5 shadow-sm bg-[#1A1D2B]"
                  onClick={() => handleDownload(d)}
                >
                  <Download className="size-4 mr-2" /> View
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="h-9 w-9 rounded-full text-[#9498B8] hover:text-red-600 hover:bg-red-50 hover:border-red-100 transition-colors"
                  onClick={() => handleDelete(d.id)}
                >
                  <Trash className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
