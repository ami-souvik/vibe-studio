"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  QuotationLineItem,
  Project,
  Lead,
  SiteVisitDraft,
  Quotation,
  QuotationMaterialDetail,
  QuotationWarrantyDetail,
} from "@/types";

import { FileText, X, Loader2 } from "lucide-react";
import { Button } from "@polaris-frame/ui";
import { PDFViewer, PDFDownloadLink } from "@react-pdf/renderer";
import { QuotationDocument } from "@/components/quotation/quotation-document";

interface PreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project | null;
  lead?: Lead | null;
  siteVisit?: SiteVisitDraft | null;
  lineItems: QuotationLineItem[];
  discount: number;
  subtotal: number;
  finalPrice: number;
  validUntil: string;
  materialDetails: QuotationMaterialDetail[];
  warrantyDetails: QuotationWarrantyDetail[];
  orgConfig?: {
    termsConditions?: string;
    agreementText?: string;
    companyName?: string;
    companyAddress?: string;
    companyPhone?: string;
    companyEmail?: string;
  } | null;
  preparedBy?: string;
}

export function QuotationPreviewDialog({
  open,
  onOpenChange,
  project,
  lead,
  siteVisit,
  lineItems,
  discount,
  subtotal,
  finalPrice,
  validUntil,
  materialDetails,
  warrantyDetails,
  orgConfig,
  preparedBy,
}: PreviewDialogProps) {
  const [viewType, setViewType] = useState<"CLIENT" | "VENDOR">("CLIENT");

  const quotation: Quotation = {
    id: "preview",
    version: 1,
    lineItems,
    total: subtotal,
    discount,
    finalPrice,
    status: "draft",
    validUntil,
    createdAt: new Date().toISOString(),
    materialDetails,
    warrantyDetails,
  };

  const clientName = lead?.name || project?.name || "Client";
  const fileName = `Quotation_Draft_${clientName.replace(/[^a-zA-Z0-9]/g, "_").replace(/_+/g, "_")}.pdf`;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[92vh] flex flex-col bg-[#0D0F1A] border border-[#2A2D3E] shadow-2xl rounded-2xl p-0 gap-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Quotation Document Preview</DialogTitle>
        </DialogHeader>

        {/* Toolbar */}
        <div className="shrink-0 bg-[#1A1D2B] border-b border-[#2A2D3E] px-5 py-3 flex justify-between items-center rounded-t-2xl">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#9498B8]" />
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#9498B8]">
              Preview
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-[#212436] rounded-xl p-1 border border-[#2A2D3E]">
              <button
                onClick={() => setViewType("CLIENT")}
                className={`text-[10px] font-black uppercase tracking-widest h-7 px-4 rounded-lg transition-colors ${
                  viewType === "CLIENT"
                    ? "bg-[#2A2D3E] text-[#F0F2FA]"
                    : "text-[#9498B8] hover:text-[#F0F2FA]"
                }`}
              >
                Client
              </button>
              <button
                onClick={() => setViewType("VENDOR")}
                className={`text-[10px] font-black uppercase tracking-widest h-7 px-4 rounded-lg transition-colors ${
                  viewType === "VENDOR"
                    ? "bg-[#2A2D3E] text-[#F0F2FA]"
                    : "text-[#9498B8] hover:text-[#F0F2FA]"
                }`}
              >
                Vendor
              </button>
            </div>

            <PDFDownloadLink
              document={
                <QuotationDocument
                  quotation={quotation}
                  project={project}
                  lead={lead ?? null}
                  siteVisit={siteVisit ?? null}
                  viewType={viewType}
                  orgConfig={orgConfig}
                  preparedBy={preparedBy}
                />
              }
              fileName={fileName}
            >
              {({ loading: pdfLoading }) => (
                <Button variant="secondary" size="sm" disabled={pdfLoading}>
                  {pdfLoading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <>
                      <FileText className="size-4" />
                      Download PDF
                    </>
                  )}
                </Button>
              )}
            </PDFDownloadLink>

            <Button
              variant="ghost"
              size="md"
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-[#9498B8] hover:bg-[#2A2D3E] hover:text-[#F0F2FA] h-8 w-8"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* PDF Viewer */}
        <div className="flex-1 bg-[#0D0F1A] rounded-b-2xl overflow-hidden">
          <PDFViewer
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              backgroundColor: "transparent",
            }}
            showToolbar={false}
          >
            <QuotationDocument
              quotation={quotation}
              project={project}
              lead={lead ?? null}
              siteVisit={siteVisit ?? null}
              viewType={viewType}
              orgConfig={orgConfig}
              preparedBy={preparedBy}
            />
          </PDFViewer>
        </div>
      </DialogContent>
    </Dialog>
  );
}
