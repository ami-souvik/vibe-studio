"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SiteVisitForm, SiteVisitFormHandle } from "@/components/site-visit/form";
import { Button, PageLayout } from "@polaris-frame/ui";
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
        <Loader2 className="h-8 w-8 animate-spin text-[#9498B8]" />
      </div>
    );
  }

  if (!leadId && !editId) {
    return (
      <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed border-[#363A52] rounded-2xl bg-[#212436]/50 m-6">
        <h2 className="text-xl font-bold text-[#F0F2FA] mb-2">No Lead Selected</h2>
        <p className="text-sm text-[#9498B8]">
          Please access this form through a Lead or Site Visit.
        </p>
      </div>
    );
  }

  return (
    <PageLayout
      title={initialData ? "Edit Site Visit" : "New Site Visit"}
      description={
        initialData
          ? `Editing survey for ${initialData.propertyInfo?.location || "property"}.`
          : "Record site measurements, scope, and design preferences."
      }
      actions={
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="size-4" /> Back
          </Button>
          <Button size="sm" onClick={() => formRef.current?.submit()}>
            <Save className="size-4" />
            {initialData ? "Update" : "Save"}
          </Button>
        </div>
      }
    >
      <SiteVisitForm
        ref={formRef}
        leadId={leadId || initialData?.leadId || ""}
        initialData={initialData || undefined}
      />
    </PageLayout>
  );
}
