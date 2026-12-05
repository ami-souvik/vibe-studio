"use client";

import { useState, useEffect } from "react";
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
} from "@polaris-frame/ui";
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
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Payment" : "Record Payment"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update the milestone payment record."
              : "Log a payment milestone against a project."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field label="Project" required>
            <Select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
            >
              <option value="">— Select project —</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Milestone" required>
              <Select value={milestone} onChange={(e) => setMilestone(e.target.value)}>
                {milestones.map((m) => (
                  <option key={m.label} value={m.label}>
                    {m.label} ({m.percentage}%)
                  </option>
                ))}
                <option value="__custom__">Custom…</option>
              </Select>
              {milestone === "__custom__" && (
                <Input
                  placeholder="e.g. Mid-execution top-up"
                  value={customMilestone}
                  onChange={(e) => setCustomMilestone(e.target.value)}
                  className="mt-2"
                />
              )}
            </Field>

            <Field label="Status" required>
              <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as "paid" | "pending")}
              >
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
              </Select>
            </Field>
          </div>

          <Field label="Amount (₹)" required>
            <Input
              prefix="₹"
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value === "" ? "" : Number(e.target.value))}
              placeholder="0"
            />
          </Field>

          <Field label="Notes (optional)">
            <Input
              placeholder="e.g. Cheque no. 123456 / NEFT ref…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
                <>
                  <DollarSign className="h-4 w-4" />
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
