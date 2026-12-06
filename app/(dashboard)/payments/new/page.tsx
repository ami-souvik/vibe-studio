"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Field,
  Input,
  PageLayout,
  Select,
} from "@polaris-frame/ui";
import { Project } from "@/types";
import { DollarSign } from "lucide-react";
import { toast } from "sonner";

interface PaymentMilestone {
  label: string;
  percentage: number;
}

export default function NewPaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const projectId = searchParams.get("projectId") || "";
  const paymentId = searchParams.get("id");

  const [projects, setProjects] = useState<Project[]>([]);
  const [milestones, setMilestones] = useState<PaymentMilestone[]>([]);
  const [loading, setLoading] = useState(false);

  const [selectedProjectId, setSelectedProjectId] = useState(projectId);
  const [milestone, setMilestone] = useState("");
  const [customMilestone, setCustomMilestone] = useState("");
  const [amount, setAmount] = useState<number>(0);
  const [status, setStatus] = useState("paid");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/organization").then((r) => r.json()),
    ]).then(([projectsData, orgData]) => {
      setProjects(Array.isArray(projectsData) ? projectsData : []);
      const m: PaymentMilestone[] = orgData?.paymentMilestones || [];
      setMilestones(m);
      if (m.length > 0 && !paymentId) setMilestone(m[0].label);
    });

    if (paymentId) {
      fetch(`/api/payments/${paymentId}`)
        .then((r) => r.json())
        .then((data) => {
          setSelectedProjectId(data.projectId || "");
          setMilestone(data.milestone || "");
          setAmount(data.amount || 0);
          setStatus(data.status || "paid");
          setNotes(data.notes || "");
        });
    }
  }, [paymentId]);

  const effectiveMilestone = milestone === "__custom__" ? customMilestone : milestone;

  const savePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProjectId) return toast.error("Please select a project");
    if (!effectiveMilestone) return toast.error("Please select or enter a milestone");
    if (!amount || amount <= 0) return toast.error("Please enter a valid amount");

    setLoading(true);
    try {
      const url = paymentId ? `/api/payments/${paymentId}` : "/api/payments";
      const method = paymentId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: selectedProjectId,
          milestone: effectiveMilestone,
          amount,
          status,
          notes,
        }),
      });

      if (res.ok) {
        toast.success(paymentId ? "Payment updated" : "Payment recorded");
        router.push("/payments");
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
    <PageLayout
      title={paymentId ? "Edit Payment" : "Record Payment"}
      description="Log a payment milestone against a project."
      backLabel="Payments"
      onBack={() => router.back()}
      actions={
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button type="submit" form="new-payment-form" size="sm" loading={loading}>
            <DollarSign className="h-4 w-4" />
            {paymentId ? "Update" : "Record Payment"}
          </Button>
        </div>
      }
    >
      <form id="new-payment-form" onSubmit={savePayment} className="max-w-2xl space-y-6">
        <Card padded={false}>
          <CardHeader>
            <CardTitle>Payment Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Project */}
            <Field label="Project" htmlFor="payment-project" required>
              <Select
                id="payment-project"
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
              {/* Milestone */}
              <Field label="Milestone" htmlFor="payment-milestone" required>
                <Select
                  id="payment-milestone"
                  value={milestone}
                  onChange={(e) => setMilestone(e.target.value)}
                >
                  <option value="">Select milestone...</option>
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

              {/* Status */}
              <Field label="Status" htmlFor="payment-status" required>
                <Select
                  id="payment-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                </Select>
              </Field>
            </div>

            {/* Amount */}
            <Field label="Amount (₹)" htmlFor="payment-amount" required>
              <Input
                id="payment-amount"
                prefix="₹"
                type="number"
                min={0}
                value={amount || ""}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="font-semibold"
                placeholder="0"
              />
            </Field>

            {/* Notes */}
            <Field label="Notes" htmlFor="payment-notes">
              <Input
                id="payment-notes"
                placeholder="e.g. Cheque no. 123456 / NEFT ref..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </Field>
          </CardContent>
        </Card>
      </form>
    </PageLayout>
  );
}
