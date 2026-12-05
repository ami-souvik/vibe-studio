"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { SiteVisitForm, SiteVisitFormHandle } from "@/components/site-visit/form";
import { Button, EmptyState, PageLayout } from "@polaris-frame/ui";
import { SiteVisitDraft } from "@/types";
import { Loader2, Save, ArrowLeft, MapPin } from "lucide-react";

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
        <Loader2 className="h-8 w-8 animate-spin text-[#616161]" />
      </div>
    );
  }

  if (!leadId && !editId) {
    return (
      <EmptyState
        icon={<MapPin className="h-6 w-6" />}
        title="No Lead Selected"
        description="Please access this form through a Lead or Site Visit."
        action={
          <Button variant="secondary" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" /> Go Back
          </Button>
        }
      />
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
          <Button variant="primary" size="sm" onClick={() => formRef.current?.submit()}>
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
