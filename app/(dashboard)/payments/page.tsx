"use client";

import { useEffect, useState } from "react";
import { Button, PageLayout } from "shared";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Payment, Project } from "@/types";
import { Plus, Search, Landmark, Trash, Edit2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/core";
import { toast } from "sonner";

import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { ResponsiveView } from "@/components/dashboard/responsive-view";
import { EmptyTable } from "@/components/layout/empty-table";
import { Skeleton } from "@/components/ui/skeleton";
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
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5">
          <div className="relative col-span-1 md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C6080]" />
            <Input
              placeholder="Search by project or ID..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-2 mt-2">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredPayments.length === 0 ? (
          <EmptyTable label="Payments" onAction={openNew} />
        ) : (
          <ResponsiveView
            desktop={
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="py-4 px-6">Project Archive</TableHead>
                    <TableHead className="text-center">Milestone</TableHead>
                    <TableHead className="text-right px-6">Amount (INR)</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="px-6">Recorded</TableHead>
                    <TableHead className="text-right pr-6">Actions</TableHead>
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
                        className="group hover:bg-[#212436]/50 transition-colors cursor-pointer"
                        onClick={() => router.push(`/projects/${p.projectId}`)}
                      >
                        <TableCell className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-[#212436] flex items-center justify-center shrink-0 border border-[#2A2D3E] text-[#9498B8]">
                              <Landmark className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-bold text-[#F0F2FA] leading-tight">
                                {projects[p.projectId] || "Unknown Client"}
                              </div>
                              <div className="text-[10px] text-[#9498B8] font-mono mt-0.5">
                                {p.id.slice(0, 12).toUpperCase()}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <StatusBadge
                            label={p.milestone}
                            variant="zinc"
                            className="bg-[#212436] border-none"
                          />
                        </TableCell>
                        <TableCell className="font-bold text-[#F0F2FA] tabular-nums text-right px-6">
                          ₹{p.amount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-center">
                          <StatusBadge label={p.status} variant="green" />
                        </TableCell>
                        <TableCell className="px-6 text-[10px] text-[#9498B8] font-bold uppercase tracking-widest">
                          {p.recordedAt ? new Date(p.recordedAt).toLocaleDateString() : "--"}
                        </TableCell>
                        <TableCell className="text-right pr-6">
                          <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-[#5C6080] hover:text-[#F0F2FA]"
                              onClick={(e) => openEdit(p, e)}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-[#5C6080] hover:text-red-600 hover:bg-red-50"
                              onClick={(e) => handleDelete(p.id, e)}
                            >
                              <Trash className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            }
            mobile={filteredPayments.map((p) => (
              <MobileCard
                key={p.id}
                title={projects[p.projectId] || "Unknown Client"}
                subtitle={p.milestone}
                headerIcon={<Landmark className="h-5 w-5 text-[#9498B8]" />}
                status={<StatusBadge label={p.status} variant="green" />}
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
                      variant="ghost"
                      size="icon-sm"
                      className="text-[#5C6080]"
                      onClick={(e) => openEdit(p, e)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="text-[#5C6080]"
                      onClick={(e) => handleDelete(p.id, e)}
                    >
                      <Trash className="w-4 h-4" />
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
