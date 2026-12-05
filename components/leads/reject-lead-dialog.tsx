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
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mb-1 flex items-center gap-2 text-[#b91c1c]">
            <AlertCircle className="h-4 w-4" />
            <DialogTitle>Reject Lead</DialogTitle>
          </div>
          <DialogDescription>
            Are you sure you want to reject <strong>{lead.name}</strong>? This action will mark the
            lead as rejected in the pipeline.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Field label="Rejection Reason" required error={errors.rejected_reason?.message}>
            <Input
              {...register("rejected_reason")}
              placeholder="e.g., Budget constraint, Not interested, etc."
              hasError={Boolean(errors.rejected_reason)}
              autoFocus
            />
          </Field>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Rejection"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
