"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Button, PageLayout } from "@polaris-frame/ui";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Label,
} from "@/components/ui/core";
import { Project } from "@/types";
import { DollarSign, Loader2, ArrowLeft } from "lucide-react";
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
      actions={
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            className="rounded-full px-4"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" /> Cancel
          </Button>
          <Button size="sm" onClick={savePayment} disabled={loading} className="rounded-full px-6">
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <DollarSign className="size-4" />
            )}
            {paymentId ? "Update" : "Record Payment"}
          </Button>
        </div>
      }
    >
      <form onSubmit={savePayment} className="max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Payment Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Project */}
            <div className="space-y-2">
              <Label>Project *</Label>
              <Select
                value={selectedProjectId || "_none"}
                onValueChange={(v) => setSelectedProjectId(v === "_none" ? "" : v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select project..." />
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
                <Label>Milestone *</Label>
                <Select value={milestone} onValueChange={setMilestone}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select milestone..." />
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
                    className="mt-2"
                  />
                )}
              </div>

              {/* Status */}
              <div className="space-y-2">
                <Label>Status *</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label>Amount (₹) *</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5C6080] font-bold text-sm">
                  ₹
                </span>
                <Input
                  type="number"
                  min={0}
                  value={amount || ""}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="pl-7 font-bold text-base"
                  placeholder="0"
                />
              </div>
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <Label>Notes</Label>
              <Input
                placeholder="e.g. Cheque no. 123456 / NEFT ref..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      </form>
    </PageLayout>
  );
}
