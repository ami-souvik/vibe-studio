"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button, Field, Input, Modal } from "@polaris-frame/ui";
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
    <Modal
      open={open}
      onClose={() => onOpenChange(false)}
      maxWidth={440}
      title={
        <span className="inline-flex items-center gap-2 text-[#b91c1c]">
          <AlertTriangle className="h-4 w-4" />
          Archive Project
        </span>
      }
    >
      <p className="mb-4 text-[13px] leading-[19px] text-[#616161]">
        Are you sure you want to permanently archive the project <strong>{project.name}</strong>?
        This action cannot be undone. Associated site visits and quotations will remain but access
        to this project master will be restricted.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field label="Reason for Archiving" required error={errors.reason?.message}>
          <Input
            {...register("reason")}
            placeholder="e.g., Project completed, Client cancelled, Duplicate entry..."
            hasError={!!errors.reason}
            autoFocus
          />
        </Field>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" loading={loading}>
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Confirm Archive"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
