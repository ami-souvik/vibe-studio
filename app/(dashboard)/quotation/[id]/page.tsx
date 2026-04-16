"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Printer, Mail, Loader2 } from "lucide-react";
import { PDFDownloadLink, PDFViewer } from "@react-pdf/renderer";
import { Quotation, Project, Lead, SiteVisitDraft } from "@/types";

import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { QuotationDocument } from "@/components/quotation/quotation-document";

export default function QuotationDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [lead, setLead] = useState<Lead | null>(null);
  const [siteVisit, setSiteVisit] = useState<SiteVisitDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewType, setViewType] = useState<"CLIENT" | "VENDOR">("CLIENT");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`/api/quotation/${id}`);
        const q = await res.json();

        if (!q) {
          setLoading(false);
          return;
        }

        let pData = null;
        let lData = null;
        let svData = null;

        if (q.projectId) {
          const pRes = await fetch(`/api/projects/${q.projectId}`);
          pData = await pRes.json();

          if (pData?.leadId) {
            const lRes = await fetch(`/api/leads/${pData.leadId}`);
            lData = await lRes.json();

            const svRes = await fetch(`/api/site-visit?leadId=${pData.leadId}`);
            const svResult = await svRes.json();
            if (Array.isArray(svResult) && svResult.length > 0) {
              svData = svResult[svResult.length - 1];
            }
          }
        } else if (q.leadId) {
          const lRes = await fetch(`/api/leads/${q.leadId}`);
          lData = await lRes.json();

          const svRes = await fetch(`/api/site-visit?leadId=${q.leadId}`);
          const svResult = await svRes.json();
          if (Array.isArray(svResult) && svResult.length > 0) {
            svData = svResult[svResult.length - 1];
          }
        }

        // Batch state updates to ensure PDF viewer only initializes once
        setQuotation(q);
        setProject(pData);
        setLead(lData);
        setSiteVisit(svData);
      } catch (e) {
        console.error("Failed to fetch quotation details:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => setIsMounted(true), []);

  if (loading)
    return (
      <div className="p-20 text-center flex flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-slate-300" />
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          Preparing Quotation...
        </p>
      </div>
    );
  if (!quotation)
    return (
      <div className="p-20 text-center text-slate-400 font-bold uppercase tracking-widest">
        Estimation document not found.
      </div>
    );

  return (
    <PageContainer>
      <div className="flex justify-between items-center no-print mb-6">
        <Button
          variant="ghost"
          className="rounded-full gap-2 text-slate-400 hover:text-zinc-900 group"
          onClick={() => {
            if (quotation?.projectId) {
              router.push(`/projects/${quotation.projectId}`);
            } else if (quotation?.leadId) {
              router.push(`/leads/${quotation.leadId}`);
            } else {
              router.push("/quotation");
            }
          }}
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest">
            {quotation?.projectId ? "Return to Project" : "Return to Lead"}
          </span>
        </Button>
        <div className="flex gap-4">
          <StatusBadge
            label="Finalized Quotation"
            variant="zinc"
            className="bg-slate-50 border-none"
          />

          <div className="flex bg-white rounded-full p-1 border border-slate-100 mr-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewType("CLIENT")}
              className={`rounded-full text-[10px] font-bold uppercase tracking-widest h-8 px-6 ${
                viewType === "CLIENT" ? "bg-slate-100 text-zinc-900" : "text-slate-400"
              }`}
            >
              Client View
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewType("VENDOR")}
              className={`rounded-full text-[10px] font-bold uppercase tracking-widest h-8 px-6 ${
                viewType === "VENDOR" ? "bg-slate-100 text-zinc-900" : "text-slate-400"
              }`}
            >
              Vendor View
            </Button>
          </div>

          <PDFDownloadLink
            document={
              <QuotationDocument
                quotation={quotation}
                project={project}
                lead={lead}
                siteVisit={siteVisit}
                viewType={viewType}
              />
            }
            fileName={`Quotation_E-${quotation.id.slice(-6).toUpperCase()}_${viewType}.pdf`}
            className="rounded-full border-slate-100 font-bold uppercase gap-2 flex items-center"
          >
            {({ loading: pdfLoading }: { loading: boolean }) => (
              <Button className="rounded-full bg-white text-zinc-900 hover:bg-slate-100 font-bold uppercase px-8 transition-all hover:scale-[1.02] border border-slate-200 border-b-2">
                {pdfLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Printer className="w-4 h-4 mr-2" />
                    Download {viewType}
                  </>
                )}
              </Button>
            )}
          </PDFDownloadLink>

          <Button className="rounded-full bg-zinc-900 text-white font-bold uppercase gap-2 px-8">
            <Mail className="w-4 h-4" /> Transmit to Client
          </Button>
        </div>
      </div>
      <div className="w-full h-[80vh] bg-slate-800 overflow-hidden border border-white/5 shadow-inner mt-4 rounded-[24px]">
        {isMounted && (
          <PDFViewer width="100%" height="100%" showToolbar={true} className="border-none">
            <QuotationDocument
              quotation={quotation}
              project={project}
              lead={lead}
              siteVisit={siteVisit}
              viewType={viewType}
            />
          </PDFViewer>
        )}
      </div>
    </PageContainer>
  );
}
