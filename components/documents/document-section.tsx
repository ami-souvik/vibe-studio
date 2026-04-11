"use client";

import { useState } from "react";
import { DocumentItem } from "@/types";
import { Button } from "@/components/ui/button";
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
      // 1. Get Presigned URL
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename: file.name, contentType: file.type }),
      });

      if (!res.ok) throw new Error("Failed to get upload url");
      const { url, key } = await res.json();

      // 2. Upload file to S3
      const uploadRes = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadRes.ok) throw new Error("Failed to upload file");

      // 3. Update documents list
      const newDoc: DocumentItem = {
        id: crypto.randomUUID(),
        name: file.name,
        s3Key: key,
        uploadedAt: new Date().toISOString(),
      };

      await onUpdate([...documents, newDoc]);
      toast.success("Document uploaded successfully");
    } catch (error) {
      console.error("Upload error details:", error);
      toast.error("Failed to upload document");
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
    <Card className={cn("rounded-[24px] border-slate-100 shadow-sm overflow-hidden", className)}>
      <CardHeader className="bg-slate-50/50 border-b border-slate-100 flex flex-row items-center justify-between py-4 px-6">
        <CardTitle className="text-sm font-bold flex items-center gap-2 text-zinc-900">
          <FileText className="w-5 h-5 text-slate-400" /> {title}
        </CardTitle>
        <div>
          <input
            type="file"
            id="doc-upload"
            className="hidden"
            onChange={handleUploadTemp}
            disabled={uploading || isUpdating}
          />
          <label htmlFor="doc-upload">
            <div
              className={`cursor-pointer h-9 px-4 text-xs bg-zinc-900 border border-zinc-900 text-white flex items-center justify-center font-bold uppercase tracking-widest transition-all hover:bg-zinc-800 rounded-full ${uploading || isUpdating ? "opacity-50 pointer-events-none" : ""}`}
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin mr-2" />
              ) : (
                <Plus className="w-3.5 h-3.5 mr-2" />
              )}
              Upload
            </div>
          </label>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-slate-100">
          {documents.length === 0 && (
            <div className="p-8 text-center text-slate-400 font-serif italic text-sm">
              No documents uploaded yet.
            </div>
          )}
          {documents.map((d: DocumentItem) => (
            <div
              key={d.id}
              className="p-5 flex justify-between items-center group hover:bg-slate-50/80 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800">{d.name}</p>
                  <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-1">
                    {new Date(d.uploadedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-full border-slate-100 text-slate-600 hover:text-zinc-900 hover:bg-slate-50 text-[10px] uppercase font-bold tracking-widest px-4 shadow-sm"
                  onClick={() => handleDownload(d)}
                >
                  <Download className="w-3.5 h-3.5 mr-1.5" /> View
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="h-8 w-8 rounded-full text-slate-300 hover:text-red-600 hover:bg-red-50"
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
