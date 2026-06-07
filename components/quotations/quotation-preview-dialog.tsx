"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { QuotationLineItem, Project, Lead, SiteVisitDraft } from "@/types";

import { BadgeCheck, FileText, X } from "lucide-react";
import { Button } from "shared";
import { getClientComputedTotal, getVendorComputedTotal } from "@/lib/quotation-utils";
import { cn } from "@/lib/utils";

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
}: PreviewDialogProps) {
  const groupedItems = lineItems.reduce(
    (acc, item) => {
      if (!acc[item.roomName]) acc[item.roomName] = [];
      acc[item.roomName].push(item);
      return acc;
    },
    {} as Record<string, QuotationLineItem[]>
  );

  const [viewType, setViewType] = useState<"CLIENT" | "VENDOR">("CLIENT");

  const displaySubtotal =
    viewType === "CLIENT"
      ? lineItems.reduce((sum, item) => sum + getClientComputedTotal(item), 0)
      : lineItems.reduce((sum, item) => sum + getVendorComputedTotal(item), 0);

  const displayDiscount = viewType === "CLIENT" ? discount : 0;
  const displayFinalPrice = Math.max(0, displaySubtotal - displayDiscount);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[90vh] overflow-y-auto bg-[#1A1D2B] border border-[#363A52] shadow-2xl rounded-[32px] p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Quotation Document Preview</DialogTitle>
        </DialogHeader>

        <div className="sticky top-0 z-50 bg-[#212436] border-b border-[#363A52] p-4 flex justify-between items-center no-print">
          <div className="flex items-center gap-3 ml-4">
            <FileText className="w-5 h-5 text-[#F0F2FA]" />
            <span className="text-xs font-black uppercase tracking-widest text-[#F0F2FA]">
              Document Draft Preview
            </span>
          </div>
          <div className="flex gap-2">
            <div className="flex bg-[#212436] border border-[#363A52] rounded-full p-1 mr-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewType("CLIENT")}
                className={cn(
                  "rounded-full text-[10px] font-bold uppercase uppercase tracking-widest h-7",
                  viewType === "CLIENT" ? "bg-[#1A1D2B] shadow-sm text-[#F0F2FA]" : "text-[#9498B8]"
                )}
              >
                Client View
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewType("VENDOR")}
                className={cn(
                  "rounded-full text-[10px] font-bold uppercase uppercase tracking-widest h-7",
                  viewType === "VENDOR" ? "bg-[#1A1D2B] shadow-sm text-[#F0F2FA]" : "text-[#9498B8]"
                )}
              >
                Vendor View
              </Button>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full border-[#363A52] bg-[#1A1D2B] font-bold uppercase text-[10px] text-[#F0F2FA] hover:bg-[#212436]"
              onClick={() => window.print()}
            >
              Export to PDF
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="rounded-full text-[#9498B8] hover:bg-[#2A2D3E] hover:text-[#F0F2FA]"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="p-12 space-y-12 min-h-full">
          {/* HEADER */}
          <div className="flex justify-between items-start border-b border-[#2A2D3E] pb-8">
            <div className="space-y-4">
              <h2 className="text-3xl font-black font-serif tracking-tighter leading-none text-[#F0F2FA]">
                Reflect your <em className="text-zinc-600">Vibe</em>
              </h2>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#9498B8]">
                Interior Execution & Design Studio
              </p>
            </div>
            <div className="text-right space-y-1">
              <div className="bg-[#212436] border border-[#363A52] text-[#9498B8] inline-block px-4 py-1 text-xs font-bold uppercase tracking-widest mb-2 rounded-[8px]">
                DRAFT QUOTATION ({viewType})
              </div>
              <p className="text-[10px] font-bold text-[#9498B8] uppercase">
                Target Entity:{" "}
                <span className="text-slate-900">{lead?.name || project?.name || "N/A"}</span>
              </p>
              {(siteVisit?.propertyInfo?.location || lead?.location) && (
                <p className="text-[10px] font-bold text-[#9498B8] uppercase">
                  Address:{" "}
                  <span className="text-slate-900">
                    {siteVisit?.propertyInfo?.location || lead?.location}
                  </span>
                </p>
              )}
              <p className="text-[10px] font-bold text-[#9498B8] uppercase">
                Date: <span className="text-slate-900">{new Date().toLocaleDateString()}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-12">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8] mb-2">
                Estimation Breakdown
              </p>
              <h3 className="text-xl font-bold font-serif">Comprehensive Unit Estimation</h3>
              <p className="text-sm text-[#9498B8] mt-1 leading-relaxed">
                Generated for internal review and client approval.
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8] mb-2">
                Validity
              </p>
              <p className="text-sm font-bold text-slate-900">
                Until {validUntil ? new Date(validUntil).toLocaleDateString() : "N/A"}
              </p>
            </div>
          </div>

          {/* ROOM GROUPS */}
          <div className="space-y-12">
            {Object.entries(groupedItems).map(([room, items]) => (
              <div key={room} className="space-y-4">
                <div className="border-y border-[#2A2D3E] py-3 flex justify-between items-center bg-[#212436] px-4 rounded-xl">
                  <h4 className="text-sm font-bold uppercase tracking-[0.4em] text-[#F0F2FA]">
                    {room}
                  </h4>
                  <BadgeCheck className="w-5 h-5 text-[#5C6080]" />
                </div>
                <table className="w-full text-left border-collapse px-4">
                  <thead>
                    <tr className="border-b border-[#2A2D3E]">
                      <th className="py-2 text-[10px] font-bold uppercase tracking-widest text-[#9498B8]">
                        Item Description
                      </th>
                      <th className="py-2 text-[10px] font-bold uppercase tracking-widest text-[#9498B8]">
                        Size/Spec
                      </th>
                      <th className="py-2 text-[10px] font-bold uppercase tracking-widest text-[#9498B8] text-center">
                        Qty
                      </th>
                      <th className="py-2 text-[10px] font-bold uppercase tracking-widest text-[#9498B8] text-right">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-4">
                          <p className="font-bold text-slate-900">{item.item}</p>
                          <p className="text-[9px] uppercase text-[#9498B8] font-bold mt-1 tracking-tight">
                            {item.details}
                          </p>
                        </td>
                        <td className="py-4 text-xs font-mono">{item.size || "-"}</td>
                        <td className="py-4 text-center font-bold">x{item.quantity}</td>
                        <td className="py-4 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                          Rs.{" "}
                          {(viewType === "CLIENT"
                            ? getClientComputedTotal(item)
                            : getVendorComputedTotal(item)
                          ).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>

          {/* SUMMARY */}
          <div className="flex justify-end pt-12">
            <div className="w-96 space-y-3">
              <div className="flex justify-between text-sm font-bold border-b border-[#2A2D3E] pb-2">
                <span className="text-[#9498B8] uppercase tracking-widest text-[10px]">
                  Gross Estimation
                </span>
                <span className="font-mono">Rs. {displaySubtotal.toLocaleString()}</span>
              </div>
              {viewType === "CLIENT" && (
                <div className="flex justify-between text-sm font-bold border-b border-[#2A2D3E] pb-2">
                  <span className="text-[#9498B8] uppercase tracking-widest text-[10px]">
                    Adjusted Discount (-)
                  </span>
                  <span className="font-mono text-[#9498B8]">
                    Rs. {displayDiscount.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between py-6 bg-[#212436] border border-[#363A52] px-6 text-[#F0F2FA] items-center rounded-2xl shadow-sm mt-4">
                <span className="text-sm font-bold uppercase tracking-[0.2em] text-[#9498B8]">
                  Total
                </span>
                <span className="text-3xl font-black tracking-tighter">
                  Rs. {displayFinalPrice.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-20 border-t border-[#2A2D3E] text-[9px] text-[#9498B8] text-center font-bold uppercase tracking-widest leading-relaxed">
            <p>This is a computer generated draft. Final assessment post site measurement.</p>
            <p>Generated via Atelier Builder 2.0</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
