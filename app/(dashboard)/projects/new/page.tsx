"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { Lead } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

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
      <div className="p-8 space-y-4 max-w-lg mx-auto mt-16">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-32 rounded-full" />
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
    <Suspense fallback={<div>Loading project initialization...</div>}>
      <CreateProjectContent />
    </Suspense>
  );
}
