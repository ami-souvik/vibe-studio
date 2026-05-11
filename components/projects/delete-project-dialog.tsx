"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/core";
import { Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Project } from "@/types";

const deleteSchema = z.object({
  reason: z.string().min(3, "Please provide a valid reason (min 3 characters)"),
});

type DeleteFormData = z.infer<typeof deleteSchema>;

interface DeleteProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: Project;
  onSuccess: (deletedId: string) => void;
}

export function DeleteProjectDialog({
  open,
  onOpenChange,
  project,
  onSuccess,
}: DeleteProjectDialogProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DeleteFormData>({
    resolver: zodResolver(deleteSchema),
    defaultValues: {
      reason: "",
    },
  });

  const onSubmit = async (data: DeleteFormData) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: data.reason }),
      });

      if (res.ok) {
        toast.success("Project archived successfully");
        onSuccess(project.id);
        onOpenChange(false);
        reset();
      } else {
        toast.error("Failed to delete project");
      }
    } catch (e) {
      console.error(e);
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-white border border-slate-200 shadow-xl rounded-[24px] p-0 overflow-hidden">
        <DialogHeader className="p-8 bg-slate-50 border-b border-slate-100">
          <div className="flex items-center gap-3 mb-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            <DialogTitle className="text-xl font-bold tracking-tight">Archive Project</DialogTitle>
          </div>
          <DialogDescription className="text-slate-500">
            Are you sure you want to permanently archive the project <strong>{project.name}</strong>
            ? This action cannot be undone. Associated site visits and quotations will remain but
            access to this project master will be restricted.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Reason for Archiving *
            </Label>
            <Input
              {...register("reason")}
              placeholder="e.g., Project completed, Client cancelled, Duplicate entry..."
              className="h-12 rounded-xl border-slate-200 focus:border-red-500 transition-colors bg-slate-50/10"
              autoFocus
            />
            {errors.reason && (
              <p className="text-xs text-red-500 font-bold">{errors.reason.message}</p>
            )}
          </div>

          <DialogFooter className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="flex-1 rounded-xl text-slate-500 hover:bg-slate-50"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-100"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Archive"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
