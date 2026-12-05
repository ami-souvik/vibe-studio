"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import { Quotation, Project, Lead, SiteVisitDraft } from "@/types";
import { ArrowLeft, Loader2, FileText } from "lucide-react";
import { toast } from "sonner";
import { PDFDownloadLink, PDFViewer } from "@react-pdf/renderer";

import {
  Badge,
  Button,
  EmptyState,
  PageLayout,
  QuotationDetailSkeleton,
  Select,
} from "@polaris-frame/ui";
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
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        }
      >
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="Estimation document not found"
          description="This quotation may have been deleted or moved."
        />
      </PageLayout>
    );

  const clientName = lead?.name || project?.name || "Unknown Client";
  const fileName = `Quotation_${clientName.replace(/[^a-zA-Z0-9]/g, "_").replace(/_+/g, "_")}_E-${String(id).slice(-6).toUpperCase()}.pdf`;

  return (
    <PageLayout
      title={
        <span className="inline-flex flex-wrap items-center gap-2.5">
          <span>{clientName}</span>
          <Badge tone="neutral">v{quotation.version}</Badge>
        </span>
      }
      badge={{
        label: quotation.status.replace("_", " "),
        tone:
          quotation.status === "approved"
            ? "success"
            : quotation.status === "rejected"
              ? "critical"
              : quotation.status === "draft"
                ? "info"
                : quotation.status === "on_hold"
                  ? "warning"
                  : "neutral",
      }}
      description={`Recorded on ${new Date(quotation.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => router.push("/quotation")}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>

          <div className="flex rounded-xl border border-black/10 bg-[#f7f7f7] p-1">
            <button
              type="button"
              onClick={() => setViewType("CLIENT")}
              className={`h-7 cursor-pointer rounded-lg px-3.5 text-xs font-medium transition-colors ${
                viewType === "CLIENT"
                  ? "bg-white text-[#101010] shadow-xs"
                  : "text-[#616161] hover:text-[#101010]"
              }`}
            >
              Client
            </button>
            <button
              type="button"
              onClick={() => setViewType("VENDOR")}
              className={`h-7 cursor-pointer rounded-lg px-3.5 text-xs font-medium transition-colors ${
                viewType === "VENDOR"
                  ? "bg-white text-[#101010] shadow-xs"
                  : "text-[#616161] hover:text-[#101010]"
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
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <FileText className="h-4 w-4" />
                    Download PDF
                  </>
                )}
              </Button>
            )}
          </PDFDownloadLink>

          <div className="w-[140px]">
            <Select
              aria-label="Quotation status"
              disabled={isUpdating}
              value={quotation.status}
              onChange={(e) => handleStatusUpdate(e.target.value)}
            >
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
              <option value="on_hold">On Hold</option>
              <option value="discarded">Discard</option>
            </Select>
          </div>
        </div>
      }
    >
      <div className="h-[80vh] w-full overflow-hidden rounded-2xl border border-black/8 bg-[#f7f7f7] shadow-inner">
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
