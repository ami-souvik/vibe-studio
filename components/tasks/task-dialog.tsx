"use client";

import { useState } from "react";
import { useForm, useFieldArray, Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { taskSchema } from "@/lib/validations";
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
  Textarea,
} from "@polaris-frame/ui";
import { Plus, Trash, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function TaskDialog({
  open,
  onOpenChange,
  entityId,
  entityType,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityId: string;
  entityType: "lead" | "project";
  onSuccess?: () => void;
}) {
  const [loading, setLoading] = useState(false);

  type TaskFormData = z.infer<typeof taskSchema>;

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema) as unknown as Resolver<TaskFormData>,
    defaultValues: {
      entityId,
      entityType,
      title: "",
      dueDate: new Date().toISOString().split("T")[0],
      assigned_to: "current-user",
      status: "open",
      subtasks: [],
      notes: "",
      documents: [],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "subtasks",
  });

  const onSubmit = async (data: TaskFormData) => {
    setLoading(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        toast.success("Execution task initialized");
        onOpenChange(false);
        reset();
        onSuccess?.();
      } else {
        toast.error("Failed to commit task");
      }
    } catch (err) {
      console.error(err);
      toast.error("Process error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>New Task</DialogTitle>
          <DialogDescription>Define an execution objective for this project.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Field label="Task Title" required error={errors.title?.message as string | undefined}>
            <Input
              {...register("title")}
              placeholder="e.g. Electrical Layout Implementation"
              hasError={Boolean(errors.title)}
              required
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Due Date">
              <Input type="date" {...register("dueDate")} />
            </Field>
            <Field label="Assigned To">
              <Select {...register("assigned_to")}>
                <option value="current-user">Self (Current User)</option>
              </Select>
            </Field>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-[#101010]">Subtasks</span>
              <Button
                type="button"
                variant="subtle"
                size="sm"
                onClick={() => append({ title: "", status: "open" })}
              >
                <Plus className="h-3 w-3" /> Add Step
              </Button>
            </div>
            <div className="max-h-[160px] space-y-2 overflow-y-auto">
              {fields.length === 0 && (
                <div className="rounded-lg border border-dashed border-black/15 bg-[#f7f7f7] py-4 text-center text-xs text-[#616161]">
                  No subtasks — click &quot;Add Step&quot; to break this down
                </div>
              )}
              {fields.map((field, index: number) => (
                <div key={field.id} className="flex gap-2">
                  <Input
                    {...register(`subtasks.${index}.title` as const)}
                    placeholder={`Step ${index + 1}…`}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => remove(index)}
                    aria-label="Remove step"
                  >
                    <Trash className="h-4 w-4 text-[#b91c1c]" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <Field label="Notes (optional)">
            <Textarea
              {...register("notes")}
              placeholder="Methodology, blockers, or context…"
              rows={3}
            />
          </Field>

          <DialogFooter className="border-t border-black/8 pt-4">
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Save Task
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
