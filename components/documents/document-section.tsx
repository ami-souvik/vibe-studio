"use client";

import { useState } from "react";
import { DocumentItem } from "@/types";
import { Button, buttonClasses, Section, SectionContent, SectionHeader } from "@polaris-frame/ui";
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
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to upload document");
      }

      const { key } = await res.json();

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
      e.target.value = "";
    }
  };

  const handleDownload = async (doc: DocumentItem) => {
    try {
      const res = await fetch(`/api/upload?key=${encodeURIComponent(doc.s3Key)}`);
      if (!res.ok) throw new Error("Failed to get download URL");
      const { url } = await res.json();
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
    <Section className={className}>
      <SectionHeader
        icon={<FileText className="size-4 text-[#616161]" />}
        title={title}
        actions={
          <div className="w-full sm:w-auto">
            <input
              type="file"
              id="doc-upload"
              className="hidden"
              onChange={handleUploadTemp}
              disabled={uploading || isUpdating}
            />
            <label htmlFor="doc-upload" className="block w-full sm:w-auto">
              <span
                className={cn(
                  buttonClasses({ variant: "primary", size: "sm" }),
                  (uploading || isUpdating) && "pointer-events-none opacity-55"
                )}
              >
                {uploading ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Plus className="size-3.5" />
                )}
                {uploading ? "Uploading..." : "Upload"}
              </span>
            </label>
          </div>
        }
      />
      <SectionContent className="p-0">
        <div className="divide-y divide-black/8">
          {documents.length === 0 && (
            <div className="p-10 text-center">
              <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-xl border border-black/8 bg-[#f7f7f7]">
                <FileText className="size-5 text-[#8a8a8a]" />
              </div>
              <p className="m-0 text-xs font-medium text-[#616161]">No documents uploaded yet.</p>
            </div>
          )}
          {documents.map((d: DocumentItem) => (
            <div
              key={d.id}
              className="group flex flex-col justify-between gap-3 p-4 transition-colors hover:bg-[#fafafa] sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-black/8 bg-[#f7f7f7] text-[#616161]">
                  <FileText className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    className="m-0 truncate pr-2 text-[13px] font-semibold text-[#101010]"
                    title={d.name}
                  >
                    {d.name}
                  </p>
                  <p className="m-0 mt-0.5 flex items-center gap-1.5 text-xs text-[#616161]">
                    {new Date(d.uploadedAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Button variant="secondary" size="sm" onClick={() => handleDownload(d)}>
                  <Download className="size-3.5" /> View
                </Button>
                <Button
                  variant="danger-soft"
                  size="sm"
                  onClick={() => handleDelete(d.id)}
                  aria-label={`Delete ${d.name}`}
                >
                  <Trash className="size-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </SectionContent>
    </Section>
  );
}
