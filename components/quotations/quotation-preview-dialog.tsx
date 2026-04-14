"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { QuotationLineItem, Project, Lead, SiteVisitDraft } from "@/types";

import { BadgeCheck, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getItemComputedTotal } from "@/lib/quotation-utils";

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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl h-[90vh] overflow-y-auto bg-background border-2 border-slate-900 shadow-2xl rounded-none p-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Quotation Document Preview</DialogTitle>
        </DialogHeader>

        <div className="sticky top-0 z-50 bg-white border-b-2 border-slate-900 p-4 flex justify-between items-center no-print">
          <div className="flex items-center gap-3">
            <FileText className="w-5 h-5 text-slate-400" />
            <span className="text-xs font-black uppercase tracking-widest text-slate-900">
              Document Draft Preview
            </span>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-none border-slate-900 border-2 font-bold uppercase text-[10px]"
              onClick={() => window.print()}
            >
              Export to PDF
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onOpenChange(false)}
              className="rounded-none"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>

        <div className="p-12 space-y-12 min-h-full">
          {/* HEADER */}
          <div className="flex justify-between items-start border-b-2 border-slate-900 pb-8">
            <div className="space-y-4">
              <h2 className="text-3xl font-black font-serif tracking-tighter leading-none">
                Reflect your <em>Vibe</em>
              </h2>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-slate-400">
                Interior Execution & Design Studio
              </p>
            </div>
            <div className="text-right space-y-1">
              <div className="bg-slate-900 text-white inline-block px-4 py-1 text-xs font-bold uppercase tracking-widest mb-2">
                DRAFT QUOTATION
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
                <div className="border-y-2 border-slate-900 py-2 flex justify-between items-center">
                  <h4 className="text-sm font-bold uppercase tracking-[0.4em] text-slate-900">
                    {room}
                  </h4>
                  <BadgeCheck className="w-5 h-5 text-slate-200" />
                </div>
                <table className="w-full text-left border-collapse">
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
                          Rs. {getItemComputedTotal(item).toLocaleString()}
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
                <span className="font-mono">Rs. {subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm font-bold border-b border-slate-100 pb-2">
                <span className="text-slate-400 uppercase tracking-widest text-[10px]">
                  Adjusted Discount (-)
                </span>
                <span className="font-mono text-slate-600">Rs. {discount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-6 bg-slate-900 px-6 text-white items-center shadow-lg">
                <span className="text-sm font-bold uppercase tracking-[0.2em] opacity-60">
                  Final Price
                </span>
                <span className="text-3xl font-black font-serif tracking-tighter">
                  Rs. {finalPrice.toLocaleString()}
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
