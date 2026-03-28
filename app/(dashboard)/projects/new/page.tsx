"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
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
                .then(res => res.json())
                .then(data => {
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

    if (loading) return (
        <div className="flex items-center justify-center p-20 font-serif animate-pulse text-slate-400">
            Fetching context metadata...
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
