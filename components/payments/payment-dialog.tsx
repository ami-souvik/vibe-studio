"use client";

import { useState, useEffect } from "react";
import { Button } from "@polaris-frame/ui";
import {
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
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
import { Loader2, DollarSign } from "lucide-react";
import { toast } from "sonner";
import { Payment, Project } from "@/types";

interface PaymentMilestone {
  label: string;
  percentage: number;
}

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  payment?: Payment | null;
  defaultProjectId?: string;
  onSuccess?: (payment: Payment) => void;
}

export function PaymentDialog({
  open,
  onOpenChange,
  payment,
  defaultProjectId,
  onSuccess,
}: PaymentDialogProps) {
  const isEdit = !!payment;
  const [loading, setLoading] = useState(false);

  const [projects, setProjects] = useState<Project[]>([]);
  const [milestones, setMilestones] = useState<PaymentMilestone[]>([]);

  const [selectedProjectId, setSelectedProjectId] = useState(defaultProjectId || "");
  const [milestone, setMilestone] = useState("");
  const [customMilestone, setCustomMilestone] = useState("");
  const [amount, setAmount] = useState<number | "">("");
  const [status, setStatus] = useState<"paid" | "pending">("paid");
  const [notes, setNotes] = useState("");

  // Load projects + org milestones once
  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/organization").then((r) => r.json()),
    ]).then(([projectsData, orgData]) => {
      setProjects(Array.isArray(projectsData) ? projectsData : []);
      const m: PaymentMilestone[] = orgData?.paymentMilestones || [];
      setMilestones(m);
    });
  }, []);

  // Reset form whenever dialog opens/payment changes
  useEffect(() => {
    if (!open) return;
    if (payment) {
      setSelectedProjectId(payment.projectId || "");
      setMilestone(payment.milestone || "");
      setCustomMilestone("");
      setAmount(payment.amount || "");
      setStatus((payment.status as "paid" | "pending") || "paid");
      setNotes(payment.notes || "");
    } else {
      setSelectedProjectId(defaultProjectId || "");
      setMilestone(milestones[0]?.label || "");
      setCustomMilestone("");
      setAmount("");
      setStatus("paid");
      setNotes("");
    }
  }, [open, payment, defaultProjectId, milestones]);

  const effectiveMilestone = milestone === "__custom__" ? customMilestone : milestone;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return toast.error("Please select a project");
    if (!effectiveMilestone) return toast.error("Please select or enter a milestone");
    if (!amount || Number(amount) <= 0) return toast.error("Please enter a valid amount");

    setLoading(true);
    try {
      const url = isEdit ? `/api/payments/${payment?.id}` : "/api/payments";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: selectedProjectId,
          milestone: effectiveMilestone,
          amount: Number(amount),
          status,
          notes,
        }),
      });

      if (res.ok) {
        const saved = await res.json();
        toast.success(isEdit ? "Payment updated" : "Payment recorded");
        if (onSuccess) onSuccess(saved);
        onOpenChange(false);
      } else {
        const err = await res.json();
        toast.error(err?.error?.[0]?.message || "Failed to save payment");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg bg-background border border-[#2A2D3E] shadow-2xl rounded-none p-0 overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-6 py-5 bg-[#1A1D2B] border-b border-[#2A2D3E] border-l-[3px] border-l-[#F05722]">
          <DialogTitle className="text-xl font-black tracking-[-0.02em] text-[#F0F2FA]">
            {isEdit ? "Edit Payment" : "Record Payment"}
          </DialogTitle>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-1">
            {isEdit
              ? "Update the milestone payment record."
              : "Log a payment milestone against a project."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Project */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Project *
            </Label>
            <Select
              value={selectedProjectId || "_none"}
              onValueChange={(v) => setSelectedProjectId(v === "_none" ? "" : v)}
            >
              <SelectTrigger className="h-11 border-[#363A52] bg-[#212436]/30 text-sm font-bold">
                <SelectValue placeholder="Select project…" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="_none">— Select project —</SelectItem>
                {projects.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Milestone */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Milestone *
              </Label>
              <Select value={milestone} onValueChange={setMilestone}>
                <SelectTrigger className="h-11 border-[#363A52] bg-[#212436]/30 text-xs font-bold uppercase tracking-wide">
                  <SelectValue placeholder="Select milestone…" />
                </SelectTrigger>
                <SelectContent>
                  {milestones.map((m) => (
                    <SelectItem key={m.label} value={m.label}>
                      {m.label} ({m.percentage}%)
                    </SelectItem>
                  ))}
                  <SelectItem value="__custom__">Custom…</SelectItem>
                </SelectContent>
              </Select>
              {milestone === "__custom__" && (
                <Input
                  placeholder="e.g. Mid-execution top-up"
                  value={customMilestone}
                  onChange={(e) => setCustomMilestone(e.target.value)}
                  className="mt-2 h-10 border-[#363A52] bg-[#212436]/30"
                />
              )}
            </div>

            {/* Status */}
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Status *
              </Label>
              <Select value={status} onValueChange={(v) => setStatus(v as "paid" | "pending")}>
                <SelectTrigger className="h-11 border-[#363A52] bg-[#212436]/30 text-xs font-bold uppercase tracking-wide">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="paid">Paid</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Amount (₹) *
            </Label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5C6080] font-black text-sm select-none">
                ₹
              </span>
              <Input
                type="number"
                min={0}
                value={amount}
                onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
                className="pl-8 h-12 font-black text-lg tracking-tight border-[#363A52] bg-[#212436]/30"
                placeholder="0"
              />
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Notes{" "}
              <span className="text-[#5C6080] italic normal-case font-normal tracking-normal">
                (optional)
              </span>
            </Label>
            <Input
              placeholder="e.g. Cheque no. 123456 / NEFT ref…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="h-10 border-[#363A52] bg-[#212436]/30"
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
              className="bg-[#F05722] text-white font-black uppercase tracking-[0.12em] min-w-[160px]"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <DollarSign className="w-4 h-4" />
                  {isEdit ? "Update Payment" : "Record Payment"}
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
