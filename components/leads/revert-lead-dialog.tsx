"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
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
} from "@polaris-frame/ui";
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
          revert_reason: data.revert_reason,
          rejected_reason: "",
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
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mb-1 flex items-center gap-2 text-[#101010]">
            <RotateCcw className="h-4 w-4" />
            <DialogTitle>Revert Status</DialogTitle>
          </div>
          <DialogDescription>
            Are you sure you want to restore <strong>{lead.name}</strong> to active status? This
            will move the lead back to the pipeline.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Field label="Internal Note / Reason (Optional)">
            <Input
              {...register("revert_reason")}
              placeholder="e.g., Client reconsidered, Data error..."
              autoFocus
            />
          </Field>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Revert"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
