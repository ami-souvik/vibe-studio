"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Skeleton } from "@polaris-frame/ui";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { Lead } from "@/types";

function CreateProjectContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const siteVisitId = searchParams.get("fromSiteVisit");
  const leadId = searchParams.get("leadId");

  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(!!leadId);

  useEffect(() => {
    if (leadId) {
      fetch(`/api/leads/${leadId}`)
        .then((res) => res.json())
        .then((data) => {
          setLead(data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [leadId]);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      router.back();
    }
  };

  if (loading)
    return (
      <div className="mx-auto mt-16 max-w-lg space-y-4 p-8">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>
    );

  return (
    <ProjectDialog
      open={true}
      onOpenChange={handleOpenChange}
      lead={lead}
      siteVisitId={siteVisitId}
    />
  );
}

export default function NewProjectPage() {
  return (
    <Suspense
      fallback={<div className="p-8 text-sm text-[#616161]">Loading project initialization...</div>}
    >
      <CreateProjectContent />
    </Suspense>
  );
}
