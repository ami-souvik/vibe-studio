"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { QuotationLineItem, Project, Lead, SiteVisitDraft } from "@/types";

import { BadgeCheck, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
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
      <DialogContent className="max-w-5xl h-[90vh] overflow-y-auto bg-white border border-slate-200 shadow-2xl rounded-[32px] p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Quotation Document Preview</DialogTitle>
        </DialogHeader>

        <div className="sticky top-0 z-50 bg-slate-50 border-b border-slate-200 p-4 flex justify-between items-center no-print">
          <div className="flex items-center gap-3 ml-4">
            <FileText className="w-5 h-5 text-zinc-900" />
            <span className="text-xs font-black uppercase tracking-widest text-zinc-900">
              Document Draft Preview
            </span>
          </div>
          <div className="flex gap-2">
            <div className="flex bg-slate-100 rounded-full p-1 mr-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewType("CLIENT")}
                className={cn(
                  "rounded-full text-[10px] font-bold uppercase uppercase tracking-widest h-7",
                  viewType === "CLIENT" ? "bg-white shadow-sm text-zinc-900" : "text-slate-500"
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
                  viewType === "VENDOR" ? "bg-white shadow-sm text-zinc-900" : "text-slate-500"
                )}
              >
                Vendor View
              </Button>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full border-slate-200 bg-white font-bold uppercase text-[10px] text-zinc-900 hover:bg-slate-50"
              onClick={() => window.print()}
            >
              Export to PDF
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="rounded-full text-slate-400 hover:bg-slate-200 hover:text-zinc-900"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="p-12 space-y-12 min-h-full">
          {/* HEADER */}
          <div className="flex justify-between items-start border-b border-slate-100 pb-8">
            <div className="space-y-4">
              <h2 className="text-3xl font-black font-serif tracking-tighter leading-none text-zinc-900">
                Reflect your <em className="text-zinc-600">Vibe</em>
              </h2>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">
                Interior Execution & Design Studio
              </p>
            </div>
            <div className="text-right space-y-1">
              <div className="bg-slate-100 text-zinc-900 inline-block px-4 py-1 text-xs font-bold uppercase tracking-widest mb-2 rounded-[8px]">
                DRAFT QUOTATION ({viewType})
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase">
                Target Entity:{" "}
                <span className="text-slate-900">{lead?.name || project?.name || "N/A"}</span>
              </p>
              {(siteVisit?.propertyInfo?.location || lead?.location) && (
                <p className="text-[10px] font-bold text-slate-400 uppercase">
                  Address:{" "}
                  <span className="text-slate-900">
                    {siteVisit?.propertyInfo?.location || lead?.location}
                  </span>
                </p>
              )}
              <p className="text-[10px] font-bold text-slate-400 uppercase">
                Date: <span className="text-slate-900">{new Date().toLocaleDateString()}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-12">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
                Estimation Breakdown
              </p>
              <h3 className="text-xl font-bold font-serif">Comprehensive Unit Estimation</h3>
              <p className="text-sm text-slate-500 mt-1 leading-relaxed">
                Generated for internal review and client approval.
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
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
                <div className="border-y border-slate-100 py-3 flex justify-between items-center bg-slate-50 px-4 rounded-xl">
                  <h4 className="text-sm font-bold uppercase tracking-[0.4em] text-zinc-900">
                    {room}
                  </h4>
                  <BadgeCheck className="w-5 h-5 text-slate-300" />
                </div>
                <table className="w-full text-left border-collapse px-4">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Item Description
                      </th>
                      <th className="py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Size/Spec
                      </th>
                      <th className="py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-center">
                        Qty
                      </th>
                      <th className="py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50 text-sm">
                    {items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-4">
                          <p className="font-bold text-slate-900">{item.item}</p>
                          <p className="text-[9px] uppercase text-slate-400 font-bold mt-1 tracking-tight">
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
              <div className="flex justify-between text-sm font-bold border-b border-slate-100 pb-2">
                <span className="text-slate-400 uppercase tracking-widest text-[10px]">
                  Gross Estimation
                </span>
                <span className="font-mono">Rs. {displaySubtotal.toLocaleString()}</span>
              </div>
              {viewType === "CLIENT" && (
                <div className="flex justify-between text-sm font-bold border-b border-slate-100 pb-2">
                  <span className="text-slate-400 uppercase tracking-widest text-[10px]">
                    Adjusted Discount (-)
                  </span>
                  <span className="font-mono text-slate-500">
                    Rs. {displayDiscount.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between py-6 bg-slate-50 border border-slate-200 px-6 text-zinc-900 items-center rounded-2xl shadow-sm mt-4">
                <span className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">
                  Total
                </span>
                <span className="text-3xl font-black tracking-tighter">
                  Rs. {displayFinalPrice.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-20 border-t border-slate-100 text-[9px] text-slate-400 text-center font-bold uppercase tracking-widest leading-relaxed">
            <p>This is a computer generated draft. Final assessment post site measurement.</p>
            <p>Generated via Atelier Builder 2.0</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
