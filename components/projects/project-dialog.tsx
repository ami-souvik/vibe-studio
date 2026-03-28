"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/core";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import { CheckCircle2, Loader2, Info, Target } from "lucide-react";
import { toast } from "sonner";
import { Lead, SiteVisitDraft } from "@/types";
import { useRouter } from "next/navigation";

interface ProjectDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    lead?: Lead | null;
    siteVisitId?: string | null;
}

export function ProjectDialog({ open, onOpenChange, lead, siteVisitId }: ProjectDialogProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [fetchingVisit, setFetchingVisit] = useState(!!siteVisitId);
    const [siteVisit, setSiteVisit] = useState<SiteVisitDraft | null>(null);

    const {
        register,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues: {
            name: lead?.name ? `${lead.name}'s Project` : "",
            supervisorId: "current-user",
        },
    });

    useEffect(() => {
        if (open) {
            reset({
                name: lead?.name ? `${lead.name}'s Project` : "",
                supervisorId: "current-user",
            });

            if (siteVisitId) {
                setFetchingVisit(true);
                fetch(`/api/site-visit/${siteVisitId}`)
                    .then((res) => res.json())
                    .then((data) => {
                        setSiteVisit(data);
                        if (data.propertyInfo) {
                            setValue(
                                "name",
                                `${data.propertyInfo.location} - ${data.propertyInfo.type.toUpperCase()}`
                            );
                        }
                    })
                    .catch((e) => console.error("Fetch site visit error:", e))
                    .finally(() => setFetchingVisit(false));
            } else {
                setSiteVisit(null);
            }
        }
    }, [open, lead, siteVisitId, reset, setValue]);

    const onSubmit = async (data: any) => {
        setLoading(true);
        try {
            const res = await fetch("/api/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: data.name,
                    leadId: lead?.id || siteVisit?.leadId,
                    siteVisitId: siteVisit?.id || siteVisitId,
                    status: "planning",
                    supervisorId: data.supervisorId,
                }),
            });

            if (res.ok) {
                const result = await res.json();
                toast.success("Project initialized successfully");
                onOpenChange(false);
                router.push(`/projects/${result.id}`);
            } else {
                toast.error("Initialization failed");
            }
        } catch (e) {
            console.error(e);
            toast.error("Process error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl bg-background border-2 border-slate-900 shadow-[12px_12px_0px_0px_rgba(0,0,0,0.1)] rounded-none p-0 overflow-hidden">
                <DialogHeader className="p-6 bg-white border-b border-border/50">
                    <DialogTitle className="text-2xl font-bold font-serif">Initialize Execution</DialogTitle>
                    <DialogDescription className="text-slate-400">
                        Formal transformation of lead credentials into an operational project.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="px-8 py-6 space-y-6">
                    {fetchingVisit ? (
                        <div className="py-10 text-center animate-pulse text-slate-400 font-serif">
                            Mapping survey data...
                        </div>
                    ) : (
                        <>
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                        Project internal name
                                    </Label>
                                    <Input
                                        {...register("name")}
                                        placeholder="e.g. Bandra Residency - BHK 3"
                                        className="h-12 rounded-none border-slate-200 focus:border-slate-900 transition-colors bg-slate-50/10"
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                        Operations Supervisor
                                    </Label>
                                    <Select
                                        {...register("supervisorId")}
                                        className="h-12 rounded-none border-slate-200 uppercase text-[11px] font-bold tracking-widest"
                                    >
                                        <option value="current-user">Self (Current User)</option>
                                    </Select>
                                </div>
                            </div>

                            {siteVisit && (
                                <div className="bg-slate-50 border-2 border-slate-900/5 p-4 space-y-3">
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <Info className="w-4 h-4" />
                                        <span className="text-[9px] font-black uppercase tracking-widest">
                                            Baseline Metadata Found
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex items-center gap-2">
                                            <CheckCircle2 className="w-4 h-4 text-green-500" />
                                            <span className="text-xs font-bold">
                                                {siteVisit.propertyInfo.bhk} BHK Layout
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Target className="w-4 h-4 text-primary" />
                                            <span className="text-xs font-bold font-mono">
                                                SITE_SURVEY_{siteVisit.id.slice(-4).toUpperCase()}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center gap-3 bg-blue-50/50 p-4 border border-blue-100 italic text-xs text-blue-600">
                                <Info className="w-4 h-4 shrink-0" />
                                <p>
                                    Converting this lead will mark it as &quot;Converted&quot; in the pipeline and
                                    generate a unique PRJ_ID for execution tracking.
                                </p>
                            </div>
                        </>
                    )}

                    <DialogFooter className="pt-6 flex items-center justify-end gap-3 border-t border-slate-100">
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
                            Discard
                        </Button>
                        <Button type="submit" disabled={loading || fetchingVisit} size="lg">
                            {loading ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                            ) : (
                                <CheckCircle2 className="w-4 h-4 mr-2" />
                            )}
                            Start Project
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
