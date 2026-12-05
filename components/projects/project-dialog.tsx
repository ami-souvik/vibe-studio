"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Field,
  Input,
  Select,
} from "@polaris-frame/ui";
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
        const res = await fetch(`/api/projects/${project.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });

        if (res.ok) {
          toast.success("Project updated successfully");
          onOpenChange(false);
          router.refresh();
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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{project ? "Update Project" : "Initiate Project"}</DialogTitle>
          <DialogDescription>
            {project
              ? "Refine project parameters and operational oversight."
              : "Formal transformation of lead credentials into an operational project."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {fetchingVisit ? (
            <div className="py-10 text-center text-sm text-[#616161] animate-pulse">
              Mapping survey data...
            </div>
          ) : (
            <>
              <div className="space-y-4">
                <Field label={project ? "Project name" : "Project internal name"} required>
                  <Input
                    {...register("name")}
                    placeholder="e.g. Bandra Residency - BHK 3"
                    required
                  />
                </Field>

                <Field label="Operations Supervisor">
                  <Controller
                    name="supervisorId"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onChange={(e) => field.onChange(e.target.value)}>
                        <option value="current-user">Self (Current User)</option>
                      </Select>
                    )}
                  />
                </Field>
              </div>

              {siteVisit && (
                <div className="space-y-2.5 rounded-xl border border-black/8 bg-[#f7f7f7] p-4">
                  <div className="flex items-center gap-2 text-[#616161]">
                    <Info className="h-4 w-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      Baseline Metadata Found
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#101010]">
                      <CheckCircle2 className="h-4 w-4 text-[#166534]" />
                      <span>{siteVisit.propertyInfo.bhk} BHK Layout</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-xs font-semibold text-[#101010]">
                      <Target className="h-4 w-4 text-[#0d5c82]" />
                      <span>SITE_SURVEY_{siteVisit.id.slice(-4).toUpperCase()}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3 rounded-xl border border-black/8 bg-[#fafafa] p-3.5 text-xs text-[#616161]">
                <Info className="h-4 w-4 shrink-0" />
                <p className="m-0">
                  Converting this lead will mark it as &quot;Converted&quot; in the pipeline and
                  generate a unique PRJ_ID for execution tracking.
                </p>
              </div>
            </>
          )}

          <DialogFooter className="border-t border-black/8 pt-4">
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Discard
            </Button>
            <Button type="submit" variant="primary" disabled={loading || fetchingVisit}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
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
