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
import { Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { SiteVisitDraft } from "@/types";

const deleteSchema = z.object({
  reason: z.string().min(3, "Please provide a valid reason (min 3 characters)"),
});

type DeleteFormData = z.infer<typeof deleteSchema>;

interface DeleteSiteVisitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  visit: SiteVisitDraft;
  onSuccess: (deletedId: string) => void;
}

export function DeleteSiteVisitDialog({
  open,
  onOpenChange,
  visit,
  onSuccess,
}: DeleteSiteVisitDialogProps) {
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
      const res = await fetch(`/api/site-visit/${visit.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: data.reason }),
      });

      if (res.ok) {
        toast.success("Site visit deleted successfully");
        onSuccess(visit.id);
        onOpenChange(false);
        reset();
      } else {
        toast.error("Failed to delete site visit");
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
            <AlertTriangle className="h-4 w-4" />
            <DialogTitle>Delete Site Survey</DialogTitle>
          </div>
          <DialogDescription>
            Are you sure you want to permanently delete the survey for{" "}
            <strong>{visit.propertyInfo.location}</strong>? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Field label="Reason for Deletion" required error={errors.reason?.message}>
            <Input
              {...register("reason")}
              placeholder="e.g., Client cancelled, Incorrect data, Duplicate entry..."
              hasError={Boolean(errors.reason)}
              autoFocus
            />
          </Field>

          <DialogFooter>
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Deletion"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
