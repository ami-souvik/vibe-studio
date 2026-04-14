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

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch(`/api/quotation/${id}`);
        const q = await res.json();
        setQuotation(q);

        if (q) {
          if (q.projectId) {
            const pRes = await fetch(`/api/projects/${q.projectId}`);
            const pData = await pRes.json();
            setProject(pData);

            // Also fetch the lead associated with this project for client details in the PDF
            if (pData?.leadId) {
              const lRes = await fetch(`/api/leads/${pData.leadId}`);
              const lData = await lRes.json();
              setLead(lData);

              // Fetch the most recent site visit for this lead
              const svRes = await fetch(`/api/site-visit?leadId=${pData.leadId}`);
              const svData = await svRes.json();
              if (Array.isArray(svData) && svData.length > 0) {
                setSiteVisit(svData[svData.length - 1]);
              }
            }
          } else if (q.leadId) {
            const lRes = await fetch(`/api/leads/${q.leadId}`);
            const lData = await lRes.json();
            setLead(lData);

            // Fetch the most recent site visit for this lead
            const svRes = await fetch(`/api/site-visit?leadId=${q.leadId}`);
            const svData = await svRes.json();
            if (Array.isArray(svData) && svData.length > 0) {
              setSiteVisit(svData[svData.length - 1]);
            }
          }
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

  return (
    <PageContainer>
      <div className="flex justify-between items-center no-print mb-6">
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
            label="Finalized Quotation"
            variant="zinc"
            className="bg-slate-50 border-none"
          />
          <PDFDownloadLink
            document={
              <QuotationDocument
                quotation={quotation}
                project={project}
                lead={lead}
                siteVisit={siteVisit}
              />
            }
            fileName={`Quotation_E-${quotation.id.slice(-6).toUpperCase()}.pdf`}
            className="rounded-full border-slate-100 font-bold uppercase gap-2"
          >
            {({ loading: pdfLoading }: { loading: boolean }) => (
              <Button className="rounded-full bg-white text-zinc-900 hover:bg-slate-100 font-bold uppercase px-10 transition-all hover:scale-[1.02]">
                {pdfLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Printer className="w-4 h-4" />
                )}
              </Button>
            )}
          </PDFDownloadLink>

          <Button className="rounded-full bg-zinc-900 text-white font-bold uppercase gap-2 px-8">
            <Mail className="w-4 h-4" /> Transmit to Client
          </Button>
        </div>
      </div>
      <div className="w-full h-[calc(100vh-160px)] bg-slate-800 overflow-hidden border border-white/5 shadow-inner">
        <PDFViewer width="100%" height="100%" showToolbar={false} className="border-none">
          <QuotationDocument
            quotation={quotation}
            project={project}
            lead={lead}
            siteVisit={siteVisit}
          />
        </PDFViewer>
      </div>
    </PageContainer>
  );
}
