"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Quotation, Project, Lead, SiteVisitDraft } from "@/types";
import { ArrowLeft, Loader2, FileText } from "lucide-react";
import { toast } from "sonner";
import { PDFDownloadLink, PDFViewer } from "@react-pdf/renderer";

import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/dashboard/page-container";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  const [isUpdating, setIsUpdating] = useState(false);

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

  const handleStatusUpdate = async (newStatus: string) => {
    if (!quotation) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/quotation/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setQuotation((prev) =>
          prev ? { ...prev, status: newStatus as Quotation["status"] } : null
        );
        toast.success(`Quotation marked as ${newStatus.replace("_", " ")}`);
      } else {
        toast.error("Status update failed");
      }
    } catch (e) {
      console.error(e);
      toast.error("Process error");
    } finally {
      setIsUpdating(false);
    }
  };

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
          onClick={() => router.push("/quotation")}
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest">
            Back to Estimation Archives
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
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <PageHeader
          title={
            <div className="flex items-center gap-4">
              <span className="text-zinc-900">Quotation v{quotation.version}.0</span>
              <StatusBadge
                label={quotation.status.replace("_", " ")}
                variant={
                  quotation.status === "approved"
                    ? "green"
                    : quotation.status === "rejected"
                      ? "red"
                      : quotation.status === "draft"
                        ? "blue"
                        : quotation.status === "on_hold"
                          ? "yellow"
                          : "zinc"
                }
              />
            </div>
          }
          description={`Created on ${new Date(quotation.createdAt).toLocaleDateString()}`}
        />

        <div className="flex items-center gap-3">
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
            fileName={`Quotation_${quotation.id}.pdf`}
          >
            {({ loading }) => (
              <Button
                variant="outline"
                className="rounded-full font-bold uppercase gap-2 px-6 border-slate-200"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    Download {viewType} PDF
                  </>
                )}
              </Button>
            )}
          </PDFDownloadLink>

          <div className="w-[200px]">
            <Select
              disabled={isUpdating}
              value={quotation.status}
              onValueChange={handleStatusUpdate}
            >
              <SelectTrigger className="rounded-full bg-slate-50 border-slate-200 text-zinc-900 font-bold uppercase h-10 px-6 focus:ring-0">
                <div className="flex items-center gap-2">
                  <span className="text-slate-400 text-[10px] uppercase tracking-widest mr-1">
                    Actions:
                  </span>
                  <SelectValue placeholder="Update Status" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-slate-100 shadow-xl p-2">
                <SelectItem value="approved" className="text-emerald-600 font-bold">
                  Approve
                </SelectItem>
                <SelectItem value="rejected" className="text-red-600 font-bold">
                  Reject
                </SelectItem>
                <SelectItem value="on_hold" className="text-amber-600 font-bold">
                  On-Hold
                </SelectItem>
                <SelectItem value="discarded" className="text-slate-400 font-bold">
                  Discard
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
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
