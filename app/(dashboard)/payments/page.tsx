"use client";

import { useEffect, useState } from "react";
import {
  Button,
  EmptyState,
  Input,
  MobileCard,
  PageLayout,
  ResponsiveView,
  Skeleton,
  StatusBadge,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@polaris-frame/ui";
import { Payment, Project } from "@/types";
import { Plus, Search, Landmark, Trash, Edit2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PaymentDialog } from "@/components/payments/payment-dialog";

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [projects, setProjects] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  const router = useRouter();

  const fetchData = async () => {
    try {
      const [paymentsRes, projectsRes] = await Promise.all([
        fetch("/api/payments"),
        fetch("/api/projects"),
      ]);

      const payData = await paymentsRes.json();
      const projectsData = await projectsRes.json();

      const projectMap: Record<string, string> = {};
      if (Array.isArray(projectsData)) {
        projectsData.forEach((p: Project) => {
          projectMap[p.id] = p.name;
        });
      }

      setPayments(payData);
      setProjects(projectMap);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openNew = () => {
    setEditingPayment(null);
    setDialogOpen(true);
  };

  const openEdit = (payment: Payment, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingPayment(payment);
    setDialogOpen(true);
  };

  const handleSuccess = (saved: Payment) => {
    setPayments((prev) => {
      const idx = prev.findIndex((p) => p.id === saved.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = saved;
        return next;
      }
      return [saved, ...prev];
    });
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to permanently delete this payment record?")) return;
    try {
      const res = await fetch(`/api/payments/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPayments(payments.filter((p) => p.id !== id));
        toast.success("Payment record deleted successfully");
      } else {
        toast.error("Failed to delete record");
      }
    } catch (e) {
      console.error(e);
      toast.error("Internal delete error");
    }
  };

  const filteredPayments = payments.filter((p) => {
    const projectName = projects[p.projectId]?.toLowerCase() || "";
    return (
      projectName.includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <>
      <PageLayout
        title="Capital Flow"
        description="Manage project milestones and financial incoming ledger."
        actions={
          <Button onClick={openNew}>
            <Plus className="size-4" />
            Record Payment
          </Button>
        }
      >
        <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="col-span-1 md:col-span-2">
            <Input
              prefix={<Search className="h-4 w-4" />}
              placeholder="Search by project or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="mt-2 space-y-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredPayments.length === 0 ? (
          <EmptyState
            icon={<Landmark className="h-6 w-6" />}
            title="No payments recorded"
            description="Record a milestone payment to track your project ledger."
            action={
              <Button onClick={openNew}>
                <Plus className="h-4 w-4" />
                Record Payment
              </Button>
            }
          />
        ) : (
          <ResponsiveView
            desktop={
              <TableCard>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="px-6 py-3.5">Project Archive</TableHead>
                      <TableHead align="center">Milestone</TableHead>
                      <TableHead align="right" className="px-6">
                        Amount (INR)
                      </TableHead>
                      <TableHead align="center">Status</TableHead>
                      <TableHead className="px-6">Recorded</TableHead>
                      <TableHead align="right" className="pr-6">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPayments
                      .sort(
                        (a, b) =>
                          new Date(b.recordedAt || 0).getTime() -
                          new Date(a.recordedAt || 0).getTime()
                      )
                      .map((p) => (
                        <TableRow
                          key={p.id}
                          clickable
                          className="group"
                          onClick={() => router.push(`/projects/${p.projectId}`)}
                        >
                          <TableCell className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/8 bg-[#f2f2f2] text-[#616161]">
                                <Landmark className="h-4 w-4" />
                              </div>
                              <div>
                                <div className="font-semibold leading-tight text-[#101010]">
                                  {projects[p.projectId] || "Unknown Client"}
                                </div>
                                <div className="mt-0.5 font-mono text-[11px] text-[#616161]">
                                  {p.id.slice(0, 12).toUpperCase()}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell align="center">
                            <StatusBadge label={p.milestone} variant="zinc" dot={false} />
                          </TableCell>
                          <TableCell numeric align="right" className="px-6 font-semibold">
                            ₹{p.amount.toLocaleString()}
                          </TableCell>
                          <TableCell align="center">
                            <StatusBadge
                              label={p.status}
                              variant={p.status === "paid" ? "green" : "yellow"}
                            />
                          </TableCell>
                          <TableCell muted className="px-6 text-xs">
                            {p.recordedAt ? new Date(p.recordedAt).toLocaleDateString() : "--"}
                          </TableCell>
                          <TableCell align="right" className="pr-6">
                            <div className="flex justify-end gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                              <Button
                                variant="subtle"
                                size="sm"
                                aria-label="Edit payment"
                                onClick={(e) => openEdit(p, e)}
                              >
                                <Edit2 className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="danger-soft"
                                size="sm"
                                aria-label="Delete payment"
                                onClick={(e) => handleDelete(p.id, e)}
                              >
                                <Trash className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableCard>
            }
            mobile={filteredPayments.map((p) => (
              <MobileCard
                key={p.id}
                title={projects[p.projectId] || "Unknown Client"}
                subtitle={p.milestone}
                headerIcon={<Landmark className="h-5 w-5 text-[#616161]" />}
                status={
                  <StatusBadge
                    label={p.status}
                    variant={p.status === "paid" ? "green" : "yellow"}
                  />
                }
                details={[
                  { label: "Amount", value: `₹${p.amount.toLocaleString()}` },
                  {
                    label: "Recorded",
                    value: p.recordedAt ? new Date(p.recordedAt).toLocaleDateString() : "--",
                  },
                ]}
                actions={
                  <div className="flex gap-2">
                    <Button
                      variant="subtle"
                      size="sm"
                      aria-label="Edit payment"
                      onClick={(e) => openEdit(p, e)}
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="danger-soft"
                      size="sm"
                      aria-label="Delete payment"
                      onClick={(e) => handleDelete(p.id, e)}
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                }
                onClick={() => router.push(`/projects/${p.projectId}`)}
              />
            ))}
          />
        )}
      </PageLayout>

      <PaymentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        payment={editingPayment}
        onSuccess={handleSuccess}
      />
    </>
  );
}
