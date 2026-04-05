"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SiteVisitForm } from "@/components/site-visit/form";
import { PageHeader } from "@/components/dashboard/page-header";
import { SiteVisitDraft } from "@/types";
import { Loader2 } from "lucide-react";

export default function NewSiteVisitPage() {
  const searchParams = useSearchParams();
  const leadId = searchParams.get("leadId");
  const editId = searchParams.get("id");
  const [initialData, setInitialData] = useState<SiteVisitDraft | null>(null);
  const [loading, setLoading] = useState(!!editId);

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
    <div className="space-y-6">
      <PageHeader
        title={initialData ? "Edit Site Survey" : "Schedule Site Visit"}
        description={
          initialData
            ? `Updating technical survey records for ${initialData.propertyInfo.location}.`
            : "Initialize a new on-site consultation. We'll notify the team once schedule is confirmed."
        }
      />
      <SiteVisitForm
        leadId={leadId || initialData?.leadId || ""}
        initialData={initialData || undefined}
      />
    </div>
  );
}
