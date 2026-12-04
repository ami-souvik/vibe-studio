"use client";

import { useState } from "react";
import { useForm, useFieldArray, Resolver } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { taskSchema } from "@/lib/validations";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@polaris-frame/ui";
import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  Label,
} from "@/components/ui/core";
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
      <DialogContent className="max-w-xl bg-background border border-[#2A2D3E] rounded-none p-0 overflow-hidden">
        <DialogHeader className="px-6 py-5 bg-[#1A1D2B] border-b border-[#2A2D3E] border-l-[3px] border-l-[#F05722]">
          <DialogTitle className="text-xl font-black tracking-[-0.02em] text-[#F0F2FA]">
            New Task
          </DialogTitle>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-1">
            Define an execution objective for this project.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5 space-y-5">
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Task Title *
            </Label>
            <Input
              {...register("title")}
              placeholder="e.g. Electrical Layout Implementation"
              className="h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30"
              required
            />
            {errors.title && (
              <p className="text-[10px] text-red-500 font-bold">{errors.title.message as string}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Due Date
              </Label>
              <Input
                type="date"
                {...register("dueDate")}
                className="h-11 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Assigned To
              </Label>
              <Select {...register("assigned_to")}>
                <SelectTrigger className="h-11 border-[#363A52] bg-[#212436]/30 text-xs font-bold uppercase tracking-wide">
                  <SelectValue placeholder="Select assignee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="current-user">Self (Current User)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Subtasks
              </Label>
              <button
                type="button"
                onClick={() => append({ title: "", status: "open" })}
                className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#F05722] hover:opacity-70 transition-opacity"
              >
                <Plus className="w-3 h-3" /> Add Step
              </button>
            </div>
            <div className="space-y-2 max-h-[160px] overflow-y-auto">
              {fields.length === 0 && (
                <div className="text-center py-4 border border-dashed border-[#363A52] text-[10px] text-[#5C6080] font-bold uppercase tracking-widest bg-[#212436]/30">
                  No subtasks — click &quot;Add Step&quot; to break this down
                </div>
              )}
              {fields.map((field, index: number) => (
                <div key={field.id} className="flex gap-2">
                  <Input
                    {...register(`subtasks.${index}.title` as const)}
                    placeholder={`Step ${index + 1}…`}
                    className="h-10 border-[#363A52] focus:border-[#F05722] bg-[#212436]/30 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="h-10 w-10 flex items-center justify-center text-[#5C6080] hover:text-red-400 transition-colors shrink-0"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Notes{" "}
              <span className="text-[#5C6080] italic normal-case font-normal tracking-normal">
                (optional)
              </span>
            </Label>
            <Textarea
              {...register("notes")}
              placeholder="Methodology, blockers, or context…"
              className="min-h-[80px] border-[#363A52] focus:border-[#F05722] bg-[#212436]/30 resize-none text-sm"
            />
          </div>

          <DialogFooter className="pt-5 border-t border-[#2A2D3E] flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-[#9498B8]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-[#F05722] text-white font-black uppercase tracking-[0.12em] min-w-[140px]"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              Save Task
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
