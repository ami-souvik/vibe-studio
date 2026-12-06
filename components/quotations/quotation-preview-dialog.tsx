"use client";

import { useState } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  TableTab,
} from "@polaris-frame/ui";
import {
  QuotationLineItem,
  Project,
  Lead,
  SiteVisitDraft,
  Quotation,
  QuotationMaterialDetail,
  QuotationWarrantyDetail,
} from "@/types";
import { FileText, Loader2 } from "lucide-react";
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
      <DialogContent className="flex h-[92vh] max-w-5xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Quotation Document Preview</DialogTitle>
        </DialogHeader>

        <div className="flex shrink-0 items-center justify-between border-b border-black/8 bg-[#fafafa] px-5 py-3 pr-14">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#616161]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#616161]">
              Preview
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-[#f2f2f2] p-0.5">
              <TableTab active={viewType === "CLIENT"} onClick={() => setViewType("CLIENT")}>
                Client
              </TableTab>
              <TableTab active={viewType === "VENDOR"} onClick={() => setViewType("VENDOR")}>
                Vendor
              </TableTab>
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
          </div>
        </div>

        <div className="flex-1 overflow-hidden bg-[#f7f7f7]">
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
