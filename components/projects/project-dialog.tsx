"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@polaris-frame/ui";
import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@/components/ui/core";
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
import { Lead, SiteVisitDraft, Project } from "@/types";
import { useRouter } from "next/navigation";

interface ProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead?: Lead | null;
  siteVisitId?: string | null;
  project?: Project | null;
}

export function ProjectDialog({
  open,
  onOpenChange,
  lead,
  siteVisitId,
  project,
}: ProjectDialogProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetchingVisit, setFetchingVisit] = useState(!!siteVisitId);
  const [siteVisit, setSiteVisit] = useState<SiteVisitDraft | null>(null);

  const { register, handleSubmit, setValue, reset, control } = useForm({
    defaultValues: {
      name: lead?.name ? `${lead.name}'s Project` : "",
      supervisorId: "current-user",
    },
  });

  useEffect(() => {
    if (open) {
      if (project) {
        reset({
          name: project.name,
          supervisorId: project.supervisorId,
        });
        setFetchingVisit(false);
        setSiteVisit(null);
      } else {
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
          setFetchingVisit(false);
        }
      }
    }
  }, [open, lead, siteVisitId, project, reset, setValue]);

  const onSubmit = async (data: { name: string; supervisorId: string }) => {
    setLoading(true);
    try {
      if (project) {
        // Edit mode
        const res = await fetch(`/api/projects/${project.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        if (res.ok) {
          toast.success("Project updated successfully");
          onOpenChange(false);
          // Refresh page or update state
          router.refresh(); // Or a custom reload
        } else {
          toast.error("Failed to update project");
        }
        return;
      }

      if (!siteVisitId && !project) {
        toast.error("Site visit is required for initialization");
        return;
      }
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
        const {
          error: [error],
        } = await res.json();
        toast.error(error.message || "Initialization failed");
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
      <DialogContent className="max-w-2xl bg-background border border-[#2A2D3E] rounded-none p-0 overflow-hidden">
        <DialogHeader className="px-6 py-5 bg-[#1A1D2B] border-b border-[#2A2D3E] border-l-[3px] border-l-[#F05722]">
          <DialogTitle className="text-xl font-black tracking-[-0.02em] text-[#F0F2FA]">
            {project ? "Update Project" : "Initiate Project"}
          </DialogTitle>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-1">
            {project
              ? "Refine project parameters and operational oversight."
              : "Formal transformation of lead credentials into an operational project."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="px-8 py-6 space-y-6">
          {fetchingVisit ? (
            <div className="py-10 text-center animate-pulse text-[#9498B8] font-serif">
              Mapping survey data...
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                    {project ? "Project name" : "Project internal name"}
                  </Label>
                  <Input
                    {...register("name")}
                    placeholder="e.g. Bandra Residency - BHK 3"
                    className="h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                    Operations Supervisor
                  </Label>
                  <Controller
                    name="supervisorId"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger className="h-12 border-[#363A52] uppercase text-[11px] font-bold tracking-widest bg-[#212436]/30">
                          <SelectValue placeholder="Select Supervisor" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="current-user">Self (Current User)</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
              </div>

              {siteVisit && (
                <div className="bg-[#212436] border border-[#2A2D3E] p-4 space-y-3">
                  <div className="flex items-center gap-2 text-[#9498B8]">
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

              <div className="flex items-center gap-3 bg-[#1A1D2B] p-4 border border-[#2A2D3E] text-xs text-[#9498B8]">
                <Info className="w-4 h-4 shrink-0" />
                <p>
                  Converting this lead will mark it as &quot;Converted&quot; in the pipeline and
                  generate a unique PRJ_ID for execution tracking.
                </p>
              </div>
            </>
          )}

          <DialogFooter className="pt-6 flex items-center justify-end gap-3 border-t border-[#2A2D3E]">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Discard
            </Button>
            <Button
              type="submit"
              disabled={loading || fetchingVisit}
              className="bg-[#F05722] text-white font-black uppercase tracking-[0.12em]"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <CheckCircle2 className="size-4" />
              )}
              {project ? "Save Changes" : "Start Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
