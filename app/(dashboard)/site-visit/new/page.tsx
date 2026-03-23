"use client";

import { useSearchParams } from "next/navigation";
import { SiteVisitForm } from "@/components/site-visit/form";

export default function NewSiteVisitPage() {
    const searchParams = useSearchParams();
    const leadId = searchParams.get("leadId");

    if (!leadId) {
        return (
            <div className="flex flex-col items-center justify-center p-20 border-2 border-dashed rounded-xl bg-slate-50/50">
                <h2 className="text-xl font-bold text-slate-800 mb-2">Lead ID Required</h2>
                <p className="text-slate-500">Please start a site visit from the specific lead's detail page.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">New Site Visit</h1>
                <p className="text-slate-500">Capturing property details and client measurements for Lead: {leadId}</p>
            </div>
            <SiteVisitForm leadId={leadId} />
        </div>
    );
}
