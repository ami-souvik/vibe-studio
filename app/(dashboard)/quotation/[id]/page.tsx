"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Quotation, Project, QuotationLineItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/core";
import { ArrowLeft, Printer, Mail, BadgeCheck, Loader2 } from "lucide-react";
import { getItemComputedTotal } from "@/lib/quotation-utils";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";

export default function QuotationDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`/api/quotation/${id}`);
        const q = await res.json();
        setQuotation(q);

        if (q) {
          const pRes = await fetch(`/api/projects/${q.projectId}`);
          const pData = await pRes.json();
          setProject(pData);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading)
    return (
      <div className="p-20 text-center flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-slate-300" />
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          Archiving Perspective...
        </p>
      </div>
    );
  if (!quotation)
    return (
      <div className="p-20 text-center text-slate-400 font-bold uppercase tracking-widest">
        Estimation document not found.
      </div>
    );

  const groupedItems = quotation.lineItems.reduce(
    (acc, item) => {
      if (!acc[item.roomName]) acc[item.roomName] = [];
      acc[item.roomName].push(item);
      return acc;
    },
    {} as Record<string, QuotationLineItem[]>
  );

  return (
    <PageContainer className="pb-32">
      <div className="flex justify-between items-center no-print mb-12">
        <Button
          variant="ghost"
          className="rounded-full gap-2 text-slate-400 hover:text-zinc-900 group"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest">
            Return to Project
          </span>
        </Button>
        <div className="flex gap-4">
          <StatusBadge
            label="Finalized Artifact"
            variant="zinc"
            className="bg-slate-50 border-none"
          />
          <Button
            variant="outline"
            className="rounded-full border-slate-100 font-bold uppercase gap-2 px-6"
            onClick={() => window.print()}
          >
            <Printer className="w-4 h-4" /> Print PDF
          </Button>
          <Button className="rounded-full bg-zinc-900 text-white font-bold uppercase gap-2 px-8">
            <Mail className="w-4 h-4" /> Transmit to Client
          </Button>
        </div>
      </div>

      {/* QUOTATION DOCUMENT - PREMIUM EDITORIAL STYLE */}
      <Card className="rounded-[40px] border border-slate-100 shadow-2xl bg-white overflow-hidden print:border-none print:shadow-none">
        <CardContent className="p-16 space-y-16">
          <div className="flex justify-between items-start border-b border-slate-50 pb-12">
            <div className="space-y-6">
              <div>
                <h2 className="text-4xl font-bold tracking-tighter leading-none text-zinc-900">
                  Reflect your <span className="italic font-serif">Vibe</span>
                </h2>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400 mt-3">
                  Atelier & Design Execution Studio
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-2.5 h-2.5 rounded-full bg-zinc-900 animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-900">
                  Operational Persistence
                </span>
              </div>
            </div>
            <div className="text-right space-y-3">
              <div className="bg-zinc-900 text-white inline-block px-5 py-1.5 text-[9px] font-black uppercase tracking-[0.2em] rounded-full">
                QUOTATION PERSPECTIVE
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                  Document ID:{" "}
                  <span className="text-zinc-900">E-{quotation.id.slice(-6).toUpperCase()}</span>
                </p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                  Standard Date:{" "}
                  <span className="text-zinc-900">
                    {new Date(quotation.createdAt).toLocaleDateString()}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-20">
            <div className="space-y-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                Target Entity
              </p>
              <div>
                <h3 className="text-2xl font-bold tracking-tight text-zinc-900">{project?.name}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">
                  Project Code &bull; {project?.id.slice(-12).toUpperCase()}
                </p>
              </div>
            </div>
            <div className="text-right space-y-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                Temporal Horizon
              </p>
              <div className="bg-slate-50 p-4 rounded-2xl inline-block border border-slate-100">
                <p className="text-sm font-bold text-zinc-900 uppercase tracking-widest">
                  Valid UNTIL{" "}
                  {new Date(quotation.validUntil).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Groups */}
          <div className="space-y-20">
            {Object.entries(groupedItems).map(([room, items]) => (
              <div key={room} className="space-y-8">
                <div className="flex items-center gap-6">
                  <h4 className="text-xs font-black uppercase tracking-[0.5em] text-zinc-900">
                    {room}
                  </h4>
                  <div className="h-[1px] flex-1 bg-slate-50" />
                  <BadgeCheck className="w-5 h-5 text-zinc-900 opacity-10" />
                </div>
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-50">
                      <th className="py-4 text-[9px] font-black uppercase tracking-widest text-slate-400">
                        Specification Description
                      </th>
                      <th className="py-4 text-[9px] font-black uppercase tracking-widest text-slate-400">
                        Dimensions
                      </th>
                      <th className="py-4 text-[9px] font-black uppercase tracking-widest text-slate-400 text-center">
                        Qty
                      </th>
                      <th className="py-4 text-[9px] font-black uppercase tracking-widest text-slate-400 text-right">
                        Unit Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {items.map((item, idx) => (
                      <tr key={idx} className="group hover:bg-slate-50/30 transition-colors">
                        <td className="py-6">
                          <p className="font-bold text-zinc-900 text-base tracking-tight">
                            {item.item}
                          </p>
                          <p className="text-[10px] uppercase text-slate-400 font-bold mt-1.5 tracking-wide">
                            Material Matrix &bull; {item.material} &bull; {item.details}
                          </p>
                        </td>
                        <td className="py-6 text-xs font-bold text-zinc-600 uppercase tracking-tight">
                          {item.size || "-"}
                        </td>
                        <td className="py-6 text-sm font-black text-center w-24 text-zinc-900">
                          {item.quantity}
                        </td>
                        <td className="py-6 text-sm font-bold text-right font-mono text-zinc-900 whitespace-nowrap">
                          ₹{getItemComputedTotal(item).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>

          {/* Summary Footer */}
          <div className="flex justify-end pt-20 border-t border-slate-50">
            <div className="w-[450px] space-y-6">
              <div className="space-y-4 px-4">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                    Aggregate Inception
                  </span>
                  <span className="font-mono font-bold text-zinc-400">
                    ₹{quotation.total.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-rose-500">
                  <span className="text-[10px] font-black uppercase tracking-widest">
                    Incentive Reduction (-)
                  </span>
                  <span className="font-mono font-bold">
                    ₹{quotation.discount.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="flex justify-between py-10 bg-zinc-900 px-10 rounded-[32px] text-white items-center shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl -mr-16 -mt-16 group-hover:bg-white/10 transition-all duration-700" />
                <div className="relative z-10">
                  <span className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40">
                    Standard Commitment
                  </span>
                  <h3 className="text-sm font-bold mt-1">Final Perspective Value</h3>
                </div>
                <div className="relative z-10 text-right">
                  <span className="text-4xl font-bold tracking-tighter block leading-none">
                    ₹{quotation.finalPrice.toLocaleString()}
                  </span>
                  <span className="text-[8px] font-black uppercase tracking-widest opacity-40 mt-1 block">
                    Taxes as applicable
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-24 text-[9px] text-slate-300 text-center font-black uppercase tracking-[0.3em] leading-loose max-w-2xl mx-auto">
            <p>
              This document represents a formalized architectural perspective generated at the Vibe
              Atelier.
            </p>
            <p>Execution post-measurement validation mandatory &bull; persistence-2026</p>
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
