"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@polaris-frame/ui";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/core";
import { Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Lead } from "@/types";

const revertSchema = z.object({
  revert_reason: z.string().optional(),
});

type RevertFormData = z.infer<typeof revertSchema>;

interface RevertLeadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead: Lead;
  onSuccess: (updatedLead: Lead) => void;
}

export function RevertLeadDialog({ open, onOpenChange, lead, onSuccess }: RevertLeadDialogProps) {
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset } = useForm<RevertFormData>({
    resolver: zodResolver(revertSchema),
    defaultValues: {
      revert_reason: "",
    },
  });

  const onSubmit = async (data: RevertFormData) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...lead,
          status: "new",
          revert_reason: data.revert_reason, // Note: backend needs to support this if we want to save it
          rejected_reason: "", // Clear the rejection reason
        }),
      });

      if (res.ok) {
        const updated = await res.json();
        toast.success("Lead reverted to active status");
        onSuccess(updated);
        onOpenChange(false);
        reset();
      } else {
        toast.error("Failed to revert lead status");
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
      <DialogContent className="max-w-md bg-[#1A1D2B] border border-[#363A52] shadow-xl rounded-[24px] p-0 overflow-hidden">
        <DialogHeader className="p-8 bg-zinc-50 border-b border-zinc-100">
          <div className="flex items-center gap-3 mb-2 text-[#F0F2FA]">
            <RotateCcw className="w-5 h-5" />
            <DialogTitle className="text-xl font-bold tracking-tight">Revert Status</DialogTitle>
          </div>
          <DialogDescription className="text-[#9498B8]">
            Are you sure you want to restore <strong>{lead.name}</strong> to active status? This
            will move the lead back to the pipeline.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Internal Note / Reason (Optional)
            </Label>
            <Input
              {...register("revert_reason")}
              placeholder="e.g., Client reconsidered, Data error..."
              className="h-12 rounded-xl border-[#363A52] focus:border-zinc-900 transition-colors bg-[#212436]/10"
              autoFocus
            />
          </div>

          <DialogFooter className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="flex-1 rounded-xl text-[#9498B8] hover:bg-[#212436]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white shadow-md shadow-zinc-100"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Revert"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
