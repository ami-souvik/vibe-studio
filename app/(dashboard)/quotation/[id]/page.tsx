"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { Quotation, Project, Lead, SiteVisitDraft } from "@/types";
import { ArrowLeft, Loader2, FileText } from "lucide-react";
import { QuotationDetailSkeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { PDFDownloadLink, PDFViewer } from "@react-pdf/renderer";

import { Button, PageLayout } from "@polaris-frame/ui";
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
  const { data: session } = useSession();
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [project, setProject] = useState<Project | null>(null);
  const [lead, setLead] = useState<Lead | null>(null);
  const [siteVisit, setSiteVisit] = useState<SiteVisitDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewType, setViewType] = useState<"CLIENT" | "VENDOR">("CLIENT");
  const [isUpdating, setIsUpdating] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [orgConfig, setOrgConfig] = useState<{
    termsConditions?: string;
    agreementText?: string;
    companyName?: string;
  } | null>(null);

  useEffect(() => setIsMounted(true), []);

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

        setQuotation(q);
        setProject(pData);
        setLead(lData);
        setSiteVisit(svData);

        const orgRes = await fetch("/api/organization");
        if (orgRes.ok) {
          const orgData = await orgRes.json();
          setOrgConfig(orgData);
        }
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

  if (loading) return <QuotationDetailSkeleton />;

  if (!quotation)
    return (
      <PageLayout
        title="Quotation Not Found"
        description="Quotation"
        actions={
          <Button variant="secondary" size="sm" onClick={() => router.push("/quotation")}>
            <ArrowLeft className="size-4" /> Back
          </Button>
        }
      >
        <div className="flex items-center justify-center h-[40vh] text-[#9498B8] font-bold uppercase tracking-widest text-sm">
          Estimation document not found.
        </div>
      </PageLayout>
    );

  const clientName = lead?.name || project?.name || "Unknown Client";
  const fileName = `Quotation_${clientName.replace(/[^a-zA-Z0-9]/g, "_").replace(/_+/g, "_")}_E-${String(id).slice(-6).toUpperCase()}.pdf`;

  return (
    <PageLayout
      title={
        <div className="flex items-center gap-3 flex-wrap">
          <h1 className="text-3xl md:text-4xl font-black tracking-[-0.03em] leading-none text-[#F0F2FA]">
            {clientName}
          </h1>
          <span className="text-[#3A3D52] font-black">·</span>
          <span className="text-[#9498B8] text-2xl md:text-3xl">v{quotation.version}</span>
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
      description={`Recorded on ${new Date(quotation.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => router.push("/quotation")}>
            <ArrowLeft className="size-4" /> Back
          </Button>

          <div className="flex bg-[#1A1D2B] rounded-xl p-1 border border-[#2A2D3E]">
            <button
              onClick={() => setViewType("CLIENT")}
              className={`text-[10px] font-black uppercase tracking-widest h-7 px-4 rounded-lg transition-colors ${
                viewType === "CLIENT"
                  ? "bg-[#212436] text-[#F0F2FA]"
                  : "text-[#9498B8] hover:text-[#F0F2FA]"
              }`}
            >
              Client
            </button>
            <button
              onClick={() => setViewType("VENDOR")}
              className={`text-[10px] font-black uppercase tracking-widest h-7 px-4 rounded-lg transition-colors ${
                viewType === "VENDOR"
                  ? "bg-[#212436] text-[#F0F2FA]"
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
                lead={lead}
                siteVisit={siteVisit}
                viewType={viewType}
                orgConfig={orgConfig}
                preparedBy={session?.user?.name || "Unknown"}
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

          <Select disabled={isUpdating} value={quotation.status} onValueChange={handleStatusUpdate}>
            <SelectTrigger className="w-[140px] bg-[#212436] border-[#363A52] text-[#F0F2FA] font-bold text-xs h-9 px-3 focus:ring-0 rounded-xl">
              {isUpdating ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <SelectValue placeholder="Update Status" />
              )}
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-[#2A2D3E] shadow-xl p-2">
              <SelectItem value="draft" className="text-blue-400 font-bold">
                Draft
              </SelectItem>
              <SelectItem value="sent" className="text-[#F0F2FA] font-bold">
                Sent
              </SelectItem>
              <SelectItem value="approved" className="text-emerald-400 font-bold">
                Approved
              </SelectItem>
              <SelectItem value="rejected" className="text-red-400 font-bold">
                Rejected
              </SelectItem>
              <SelectItem value="on_hold" className="text-amber-400 font-bold">
                On Hold
              </SelectItem>
              <SelectItem value="discarded" className="text-[#9498B8] font-bold">
                Discard
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      }
    >
      <div className="w-full h-[80vh] bg-[#0D0F1A] overflow-hidden border border-[#2A2D3E] rounded-2xl shadow-inner">
        {isMounted && (
          <PDFViewer width="100%" height="100%" showToolbar={true} className="border-none">
            <QuotationDocument
              quotation={quotation}
              project={project}
              lead={lead}
              siteVisit={siteVisit}
              viewType={viewType}
              orgConfig={orgConfig}
              preparedBy={session?.user?.name || "Unknown"}
            />
          </PDFViewer>
        )}
      </div>
    </PageLayout>
  );
}
