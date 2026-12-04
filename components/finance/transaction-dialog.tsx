"use client";

import { useState, useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@polaris-frame/ui";
import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Label,
} from "@/components/ui/core";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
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
      // Fetch projects for linking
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

  // Set default subcategory when category changes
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
      <DialogContent className="max-w-2xl bg-background border border-[#2A2D3E] rounded-none p-0 overflow-hidden">
        <DialogHeader className="px-6 py-5 bg-[#1A1D2B] border-b border-[#2A2D3E] border-l-[3px] border-l-[#F05722]">
          <DialogTitle className="text-xl font-black tracking-[-0.02em] text-[#F0F2FA]">
            {isEdit ? "Adjust Transaction" : "Record Fiscal Entry"}
          </DialogTitle>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-1">
            Audit and categorize capital flow across your studio operations.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="px-8 py-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Transaction Type
              </Label>
              <Controller
                name="type"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-12 border-[#363A52] uppercase text-[11px] font-bold tracking-widest bg-[#212436]/30">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="expense">Expense (-)</SelectItem>
                      <SelectItem value="income">Income (+)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Date Recorded
              </Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-4 h-4 w-4 text-[#9498B8]" />
                <Input
                  {...register("date")}
                  type="date"
                  className="pl-10 h-12 border-[#363A52] bg-[#212436]/30"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#2A2D3E]">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Fiscal Category
              </Label>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-12 border-[#363A52] uppercase text-[11px] font-bold tracking-widest bg-[#212436]/30">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPERATIONAL">Operational Cost</SelectItem>
                      <SelectItem value="MARKETING">Sales & Marketing</SelectItem>
                      <SelectItem value="PROJECT">Project Purpose</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Sub-Category
              </Label>
              <Controller
                name="subCategory"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-12 border-[#363A52] uppercase text-[11px] font-bold tracking-widest bg-[#212436]/30">
                      <SelectValue placeholder="Select sub-category" />
                    </SelectTrigger>
                    <SelectContent>
                      {subCategories.map((sub: string) => (
                        <SelectItem key={sub} value={sub}>
                          {sub}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[#2A2D3E]">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Amount (INR)
              </Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-4 h-4 w-4 text-[#9498B8]" />
                <Input
                  {...register("amount", { valueAsNumber: true })}
                  type="number"
                  placeholder="0.00"
                  className="pl-10 h-12 border-[#363A52] bg-[#212436]/30 font-bold"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Project Link (Optional)
              </Label>
              <Controller
                name="projectId"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value || "none"}
                    onValueChange={(val) => field.onChange(val === "none" ? "" : val)}
                  >
                    <SelectTrigger className="h-12 border-[#363A52] text-xs bg-[#212436]/30">
                      <SelectValue placeholder="No project" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">N/A - Studio Level</SelectItem>
                      {projects.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Audit Note
            </Label>
            <textarea
              {...register("description")}
              placeholder="Internal memo for fiscal auditing..."
              className="w-full min-h-[80px] p-4 text-sm border border-[#363A52] focus:border-[#F05722] outline-none transition-colors bg-[#212436]/30"
            />
          </div>

          <DialogFooter className="pt-6 flex flex-col md:flex-row items-center justify-end gap-3 border-t border-[#2A2D3E]">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-[#9498B8] uppercase tracking-widest text-[10px] font-black"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              size="md"
              className="bg-[#F05722] text-white font-black uppercase tracking-[0.12em] min-w-[160px]"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <span className="uppercase tracking-widest text-[11px] font-bold">
                  {isEdit ? "Sync Archive" : "Log Record"}
                </span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
