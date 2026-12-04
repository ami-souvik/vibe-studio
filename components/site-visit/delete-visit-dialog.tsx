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
        // Passing the reason in the body, although DELETE typically doesn't use a body,
        // some APIs might or we can pass it as a query param.
        // Given the current DELETE route doesn't read body, this reason is a 'speed bump' confirmation.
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
      <DialogContent className="max-w-md bg-[#1A1D2B] border border-[#363A52] shadow-xl rounded-[24px] p-0 overflow-hidden">
        <DialogHeader className="p-8 bg-[#212436] border-b border-[#2A2D3E]">
          <div className="flex items-center gap-3 mb-2 text-red-600">
            <AlertTriangle className="w-5 h-5" />
            <DialogTitle className="text-xl font-bold tracking-tight">
              Delete Site Survey
            </DialogTitle>
          </div>
          <DialogDescription className="text-[#9498B8]">
            Are you sure you want to permanently delete the survey for{" "}
            <strong>{visit.propertyInfo.location}</strong>? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Reason for Deletion *
            </Label>
            <Input
              {...register("reason")}
              placeholder="e.g., Client cancelled, Incorrect data, Duplicate entry..."
              className="h-12 rounded-xl border-[#363A52] focus:border-red-500 transition-colors bg-[#212436]/10"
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
              className="flex-1 rounded-xl text-[#9498B8] hover:bg-[#212436]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-100"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Deletion"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
