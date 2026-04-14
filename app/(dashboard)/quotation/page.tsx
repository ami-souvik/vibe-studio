"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Quotation, Project } from "@/types";
import { Plus, Search, FileText, Trash, Edit2, Copy } from "lucide-react";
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

export default function QuotationPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [projects, setProjects] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quotesRes, projectsRes] = await Promise.all([
          fetch("/api/quotation"),
          fetch("/api/projects"),
        ]);

        const quotesData = await quotesRes.json();
        const projectsData = await projectsRes.json();

        const projectMap: Record<string, string> = {};
        if (Array.isArray(projectsData)) {
          projectsData.forEach((p: Project) => {
            projectMap[p.id] = p.name;
          });
        }

        setQuotations(quotesData);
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
    if (!confirm("Are you sure you want to permanently delete this quotation?")) return;
    try {
      const res = await fetch(`/api/quotation/${id}`, { method: "DELETE" });
      if (res.ok) {
        setQuotations(quotations.filter((q) => q.id !== id));
        toast.success("Quotation record erased");
      } else {
        toast.error("Failed to delete quotation");
      }
    } catch (e) {
      console.error(e);
      toast.error("Internal delete error");
    }
  };

  const handleClone = async (original: Quotation, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Clone this quotation?")) return;

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const cloneData = { ...original } as any;
      delete cloneData.id;
      delete cloneData.PK;
      delete cloneData.SK;
      delete cloneData.createdAt;
      delete cloneData.updatedAt;
      delete cloneData.GSI1PK;
      delete cloneData.GSI1SK;

      const res = await fetch("/api/quotation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...cloneData,
          status: "draft", // Always clone as draft
        }),
      });

      if (res.ok) {
        const cloned = await res.json();
        setQuotations([cloned, ...quotations]);
        toast.success("Quotation cloned successfully");
      } else {
        toast.error("Clone operation failed");
      }
    } catch (e) {
      console.error(e);
      toast.error("Internal cloning error");
    }
  };

  const filteredQuotations = quotations.filter((q) => {
    const projectName = q.projectId ? (projects[q.projectId]?.toLowerCase() ?? "") : "";
    return (
      projectName.includes(search.toLowerCase()) ||
      q.id.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <PageContainer>
      <PageHeader
        title="Estimation Archives"
        description="Manage project quotations and financial drafts."
        actions={
          <Button asChild className="rounded-full">
            <Link href="/quotation/new">
              <Plus className="w-4 h-4 mr-2" />
              Create Quotation
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="relative col-span-1 md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by project or ID..."
            className="pl-10 h-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center animate-pulse text-slate-400 font-medium tracking-widest uppercase text-xs">
          Auditing financial projections...
        </div>
      ) : filteredQuotations.length === 0 ? (
        <EmptyTable label="Quotations" onAction={() => router.push("/quotation/new")} />
      ) : (
        <ResponsiveView
          desktop={
            <Table>
              <TableHeader className="bg-slate-50/50 border-b border-slate-100">
                <TableRow>
                  <TableHead>Project Archive</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right pr-6">Valuation (INR)</TableHead>
                  <TableHead>Expiry</TableHead>
                  <TableHead className="text-right pr-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredQuotations
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((quote) => (
                    <TableRow
                      key={quote.id}
                      className="group hover:bg-slate-50/50 transition-colors cursor-pointer"
                      onClick={() => router.push(`/quotation/${quote.id}`)}
                    >
                      <TableCell className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 text-slate-400">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-zinc-900 leading-tight">
                              {(quote.projectId ? projects[quote.projectId] : undefined) ||
                                "Unknown Client"}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                              {quote.id.slice(0, 12).toUpperCase()}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-zinc-600">
                        v{quote.version}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={quote.status}
                          variant={
                            quote.status === "approved"
                              ? "green"
                              : quote.status === "rejected"
                                ? "red"
                                : "zinc"
                          }
                        />
                      </TableCell>
                      <TableCell className="font-bold text-zinc-900 tabular-nums text-right px-6">
                        ₹{(quote.finalPrice || quote.total || 0).toLocaleString()}
                      </TableCell>
                      <TableCell className="px-6 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        {quote.validUntil
                          ? new Date(quote.validUntil).toLocaleDateString("en-US", {
                              month: "short",
                              day: "2-digit",
                              year: "numeric",
                            })
                          : "--"}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-all">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-slate-300 hover:text-zinc-900 rounded-full"
                            onClick={(e) => handleClone(quote, e)}
                          >
                            <Copy className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-slate-300 hover:text-zinc-900 rounded-full"
                            asChild
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Link href={`/quotation/new?id=${quote.id}`}>
                              <Edit2 className="w-4 h-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-full"
                            onClick={(e) => handleDelete(quote.id, e)}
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
          mobile={filteredQuotations.map((quote) => (
            <MobileCard
              key={quote.id}
              title={(quote.projectId ? projects[quote.projectId] : undefined) || "Unknown Client"}
              subtitle={`Draft Projection v${quote.version}`}
              headerIcon={<FileText className="h-5 w-5 text-slate-400" />}
              status={
                <StatusBadge
                  label={quote.status}
                  variant={
                    quote.status === "approved"
                      ? "green"
                      : quote.status === "rejected"
                        ? "red"
                        : "zinc"
                  }
                />
              }
              details={[
                {
                  label: "Valuation",
                  value: `₹${(quote.finalPrice || quote.total || 0).toLocaleString()}`,
                },
                {
                  label: "Expiry",
                  value: quote.validUntil ? new Date(quote.validUntil).toLocaleDateString() : "--",
                },
              ]}
              actions={
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-slate-300 rounded-full"
                    onClick={(e) => handleClone(quote, e)}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-slate-300 rounded-full"
                    asChild
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link href={`/quotation/new?id=${quote.id}`}>
                      <Edit2 className="w-4 h-4" />
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-slate-300 rounded-full"
                    onClick={(e) => handleDelete(quote.id, e)}
                  >
                    <Trash className="w-4 h-4" />
                  </Button>
                </div>
              }
              onClick={() => router.push(`/quotation/${quote.id}`)}
            />
          ))}
        />
      )}
    </PageContainer>
  );
}
