"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SiteVisitForm, SiteVisitFormHandle } from "@/components/site-visit/form";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { SiteVisitDraft } from "@/types";
import { Loader2, Save, ArrowLeft } from "lucide-react";

export default function NewSiteVisitPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const leadId = searchParams.get("leadId");
  const editId = searchParams.get("id");
  const [initialData, setInitialData] = useState<SiteVisitDraft | null>(null);
  const [loading, setLoading] = useState(!!editId);
  const formRef = useRef<SiteVisitFormHandle>(null);

  useEffect(() => {
    if (editId) {
      fetch(`/api/site-visit/${editId}`)
        .then((res) => res.json())
        .then((data) => {
          setInitialData(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [editId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!leadId && !editId) {
    return (
      <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed rounded-xl bg-slate-50/50">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Identification Required</h2>
        <p className="text-slate-500">
          Please access this form through the appropriate Lead or Site Visit dashboard.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20">
      <PageHeader
        title={initialData ? "Edit Site Survey" : "Schedule Site Visit"}
        description={
          initialData
            ? `Updating technical survey records for ${initialData.propertyInfo.location}.`
            : "Initialize a new on-site consultation and capture technical site data."
        }
        actions={
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="rounded-full px-6 text-slate-500 border-slate-200"
              onClick={() => router.back()}
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
            <Button
              className="rounded-full px-8 bg-zinc-900 text-white shadow-xl shadow-zinc-200"
              onClick={() => formRef.current?.submit()}
            >
              <Save className="w-4 h-4 mr-2" />
              {initialData ? "Update Survey" : "Save Survey"}
            </Button>
          </div>
        }
      />
      <div className="bg-slate-50/30 rounded-[32px] p-8 min-h-[calc(100vh-200px)]">
        <SiteVisitForm
          ref={formRef}
          leadId={leadId || initialData?.leadId || ""}
          initialData={initialData || undefined}
        />
      </div>
    </div>
  );
}
