"use client";

import { useState, useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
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
import { Loader2, Calendar, IndianRupee } from "lucide-react";
import { toast } from "sonner";
import { FINANCE_CATEGORIES, Transaction, TransactionType, Project } from "@/types";

interface TransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction?: Transaction | null;
  onSuccess?: (transaction: Transaction) => void;
}

type TransactionFormData = {
  type: TransactionType;
  category: keyof typeof FINANCE_CATEGORIES;
  subCategory: string;
  amount: number;
  date: string;
  description: string;
  projectId: string;
};

export function TransactionDialog({
  open,
  onOpenChange,
  transaction,
  onSuccess,
}: TransactionDialogProps) {
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const isEdit = !!transaction;

  const { register, handleSubmit, reset, control, watch, setValue } = useForm<TransactionFormData>({
    defaultValues: {
      type: "expense",
      category: "OPERATIONAL",
      subCategory: "",
      amount: 0,
      date: new Date().toISOString().split("T")[0],
      description: "",
      projectId: "",
    },
  });

  const selectedCategory = watch("category");
  const subCategories = useMemo(
    () => FINANCE_CATEGORIES[selectedCategory] || [],
    [selectedCategory]
  );

  useEffect(() => {
    if (open) {
      fetch("/api/projects")
        .then((res) => res.json())
        .then((data) => setProjects(Array.isArray(data) ? data : []))
        .catch((e) => console.error("Fetch projects error:", e));

      if (transaction) {
        reset({
          type: transaction.type,
          category: transaction.category,
          subCategory: transaction.subCategory,
          amount: transaction.amount,
          date: transaction.date.split("T")[0],
          description: transaction.description || "",
          projectId: transaction.projectId || "",
        });
      } else {
        reset({
          type: "expense",
          category: "OPERATIONAL",
          subCategory: FINANCE_CATEGORIES.OPERATIONAL[0],
          amount: 0,
          date: new Date().toISOString().split("T")[0],
          description: "",
          projectId: "",
        });
      }
    }
  }, [open, transaction, reset]);

  useEffect(() => {
    if (subCategories.length > 0 && !isEdit) {
      setValue("subCategory", subCategories[0]);
    }
  }, [selectedCategory, isEdit, setValue, subCategories]);

  const onSubmit = async (data: TransactionFormData) => {
    setLoading(true);
    const url = isEdit ? `/api/transactions/${transaction?.id}` : "/api/transactions";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const saved = await res.json();
        toast.success(isEdit ? "Record updated" : "Capital entry recorded");
        if (onSuccess) onSuccess(saved);
        onOpenChange(false);
      } else {
        toast.error("Internal transaction error");
      }
    } catch (e) {
      console.error(e);
      toast.error("Process error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Adjust Transaction" : "Record Fiscal Entry"}</DialogTitle>
          <DialogDescription>
            Audit and categorize capital flow across your studio operations.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Transaction Type">
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={(e) => field.onChange(e.target.value as TransactionType)}
                  >
                    <option value="expense">Expense (-)</option>
                    <option value="income">Income (+)</option>
                  </Select>
                )}
              />
            </Field>
            <Field label="Date Recorded">
              <Input
                {...register("date")}
                type="date"
                prefix={<Calendar className="h-3.5 w-3.5" />}
                required
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-black/8 pt-4 md:grid-cols-2">
            <Field label="Fiscal Category">
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onChange={(e) =>
                      field.onChange(e.target.value as keyof typeof FINANCE_CATEGORIES)
                    }
                  >
                    <option value="OPERATIONAL">Operational Cost</option>
                    <option value="MARKETING">Sales &amp; Marketing</option>
                    <option value="PROJECT">Project Purpose</option>
                  </Select>
                )}
              />
            </Field>
            <Field label="Sub-Category">
              <Controller
                name="subCategory"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onChange={(e) => field.onChange(e.target.value)}>
                    {subCategories.map((sub: string) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 border-t border-black/8 pt-4 md:grid-cols-2">
            <Field label="Amount (INR)">
              <Input
                {...register("amount", { valueAsNumber: true })}
                type="number"
                prefix={<IndianRupee className="h-3.5 w-3.5" />}
                placeholder="0.00"
                required
              />
            </Field>
            <Field label="Project Link (Optional)">
              <Controller
                name="projectId"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value || ""}
                    onChange={(e) => field.onChange(e.target.value)}
                  >
                    <option value="">N/A - Studio Level</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </Select>
                )}
              />
            </Field>
          </div>

          <Field label="Audit Note">
            <Textarea
              {...register("description")}
              placeholder="Internal memo for fiscal auditing..."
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
              ) : isEdit ? (
                "Sync Archive"
              ) : (
                "Log Record"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
