"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SiteVisitDraft, Project } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, Input, Select } from "@/components/ui/core";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";
import { CheckCircle2, Info, Loader2, Target } from "lucide-react";


import { PageHeader } from "@/components/dashboard/page-header";

export default function NewProjectPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const siteVisitId = searchParams.get("fromSiteVisit");

    const [siteVisit, setSiteVisit] = useState<SiteVisitDraft | null>(null);
    const [loading, setLoading] = useState(!!siteVisitId);
    const [submitting, setSubmitting] = useState(false);

    const [projectName, setProjectName] = useState("");
    const [supervisorId, setSupervisorId] = useState("current-user"); // Placeholder

    useEffect(() => {
        if (siteVisitId) {
            fetch(`/api/site-visit/${siteVisitId}`)
                .then(res => res.json())
                .then(data => {
                    setSiteVisit(data);
                    setProjectName(`${data.propertyInfo.location} - ${data.propertyInfo.type.toUpperCase()}`);
                    setLoading(false);
                });
        }
    }, [siteVisitId]);

    const convertToProject = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch("/api/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: projectName,
                    leadId: siteVisit?.leadId,
                    siteVisitId: siteVisit?.id,
                    status: "planning",
                    supervisorId
                }),
            });

            if (res.ok) {
                const result = await res.json();
                router.push(`/projects/${result.id}`);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center p-20">
            <div className="animate-spin h-8 w-8 border-b-2 border-primary rounded-full"></div>
        </div>
    );

    const headerActions = (
        <div className="flex gap-3">
            <Button variant="outline" className="rounded-none border-2 border-slate-900 font-bold uppercase px-6" onClick={() => router.back()}>
                Cancel
            </Button>
            <Button onClick={() => convertToProject()} disabled={submitting} className="rounded-none bg-slate-900 text-white font-bold uppercase px-8 hover:bg-slate-800">
                {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                Initialize Execution
            </Button>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-32">
            <PageHeader
                title="Initialize Execution"
                description="Engineered transformation of design surveys into operational projects."
                actions={headerActions}
            >
                <div className="flex items-center gap-6 text-sm text-slate-500 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4" />
                        <span className="font-medium">Baseline Survey: {siteVisitId || "N/A"}</span>
                    </div>
                    {siteVisit?.leadId && (
                        <div className="flex items-center gap-2">
                            <Target className="w-4 h-4" />
                            <span className="font-medium font-mono text-[10px]">LEAD# {siteVisit.leadId.slice(-8).toUpperCase()}</span>
                        </div>
                    )}
                </div>
            </PageHeader>



            <form onSubmit={convertToProject} className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">Project Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label>Internal Project Name</Label>
                            <Input
                                placeholder="e.g. Bandra BHK-2 Modern Residency"
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Assign Supervisor</Label>
                            <Select value={supervisorId} onChange={(e) => setSupervisorId(e.target.value)}>
                                <option value="current-user">Assign to Me</option>
                                <option value="supervisor_1">Ravi Sharma</option>
                                <option value="supervisor_2">Priya Das</option>
                            </Select>
                        </div>
                    </CardContent>
                </Card>

                {siteVisit && (
                    <Card className="bg-primary/5 border-primary/10">
                        <CardHeader className="flex flex-row items-center gap-2 text-primary">
                            <Info className="w-4 h-4" />
                            <CardTitle className="text-sm font-bold uppercase tracking-widest">Metadata Sync</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="text-sm space-y-2 text-slate-600">
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Mapping {siteVisit.propertyInfo.bhk} BHK property specs</li>
                                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-green-500" /> Transferring {siteVisit.measurements.length} room measurements</li>
                            </ul>
                        </CardContent>
                    </Card>
                )}

            </form>
        </div>
    );
}

