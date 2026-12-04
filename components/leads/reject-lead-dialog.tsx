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
import { Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Lead } from "@/types";

const rejectSchema = z.object({
  rejected_reason: z.string().min(3, "Please provide a valid reason (min 3 characters)"),
});

type RejectFormData = z.infer<typeof rejectSchema>;

interface RejectLeadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead: Lead;
  onSuccess: (updatedLead: Lead) => void;
}

export function RejectLeadDialog({ open, onOpenChange, lead, onSuccess }: RejectLeadDialogProps) {
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<RejectFormData>({
    resolver: zodResolver(rejectSchema),
    defaultValues: {
      rejected_reason: "",
    },
  });

  const onSubmit = async (data: RejectFormData) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leads/${lead.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...lead,
          status: "rejected",
          rejected_reason: data.rejected_reason,
        }),
      });

      if (res.ok) {
        const updated = await res.json();
        toast.success("Lead rejected successfully");
        onSuccess(updated);
        onOpenChange(false);
        reset();
      } else {
        toast.error("Failed to reject lead");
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
        <DialogHeader className="p-8 bg-[#212436] border-b border-[#2A2D3E]">
          <div className="flex items-center gap-3 mb-2 text-red-600">
            <AlertCircle className="w-5 h-5" />
            <DialogTitle className="text-xl font-bold tracking-tight">Reject Lead</DialogTitle>
          </div>
          <DialogDescription className="text-[#9498B8]">
            Are you sure you want to reject <strong>{lead.name}</strong>? This action will mark the
            lead as rejected in the pipeline.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Rejection Reason *
            </Label>
            <Input
              {...register("rejected_reason")}
              placeholder="e.g., Budget constraint, Not interested, etc."
              className="h-12 rounded-xl border-[#363A52] focus:border-red-500 transition-colors bg-[#212436]/10"
              autoFocus
            />
            {errors.rejected_reason && (
              <p className="text-xs text-red-500 font-bold">{errors.rejected_reason.message}</p>
            )}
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
              className="flex-1 rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-100"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
