"use client";

import { useEffect, useState } from "react";
import { Button } from "shared";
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
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/core";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { ResponsiveView } from "@/components/dashboard/responsive-view";
import { EmptyTable } from "@/components/layout/empty-table";

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [projects, setProjects] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const router = useRouter();

  useEffect(() => {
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

    fetchData();
  }, []);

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
    <PageContainer>
      <PageHeader
        title="Capital Flow"
        description="Manage project milestones and financial incoming ledger."
        actions={
          <Button asChild className="rounded-full">
            <Link href="/payments/new">
              <Plus className="w-4 h-4 mr-2" />
              Record Payment
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="relative col-span-1 md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by project or ID..."
            className="pl-10 h-10 rounded-xl"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center animate-pulse text-[#9498B8] font-medium tracking-widest uppercase text-xs">
          Auditing capital archives...
        </div>
      ) : filteredPayments.length === 0 ? (
        <EmptyTable label="Payments" onAction={() => router.push("/payments/new")} />
      ) : (
        <ResponsiveView
          desktop={
            <div className="bg-[#1A1D2B] border border-[#2A2D3E] rounded-2xl overflow-hidden shadow-sm">
              <Table>
                <TableHeader className="bg-[#212436]/50 border-b border-[#2A2D3E]">
                  <TableRow>
                    <TableHead className="font-bold py-4 px-6 text-[#F0F2FA]">
                      Project Archive
                    </TableHead>
                    <TableHead className="font-bold text-center text-[#F0F2FA]">
                      Milestone
                    </TableHead>
                    <TableHead className="font-bold text-right px-6 text-[#F0F2FA]">
                      Amount (INR)
                    </TableHead>
                    <TableHead className="font-bold text-center text-[#F0F2FA]">Status</TableHead>
                    <TableHead className="font-bold px-6 text-[#F0F2FA]">Recorded</TableHead>
                    <TableHead className="text-right pr-6 font-bold text-[#F0F2FA]">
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
                        className="group hover:bg-[#212436]/50 transition-colors cursor-pointer"
                        onClick={() => router.push(`/projects/${p.projectId}`)}
                      >
                        <TableCell className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-[#212436] flex items-center justify-center shrink-0 border border-[#2A2D3E] text-[#9498B8]">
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
                              className="text-[#5C6080] hover:text-[#F0F2FA] rounded-full"
                              asChild
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Link href={`/payments/new?id=${p.id}`}>
                                <Edit2 className="w-4 h-4" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="text-[#5C6080] hover:text-red-600 hover:bg-red-50 rounded-full"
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
            </div>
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
                    className="h-8 w-8 text-[#5C6080] rounded-full"
                    asChild
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link href={`/payments/new?id=${p.id}`}>
                      <Edit2 className="w-4 h-4" />
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-[#5C6080] rounded-full"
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
    </PageContainer>
  );
}
