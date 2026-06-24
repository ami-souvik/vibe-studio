"use client";

import { cn } from "@/lib/utils";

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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Quotation, Project, Lead } from "@/types";
import { Plus, Search, FileText, Trash, Edit2, Copy, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/core";
import { toast } from "sonner";

import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { ResponsiveView } from "@/components/dashboard/responsive-view";
import { EmptyTable } from "@/components/layout/empty-table";

export default function QuotationPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [projects, setProjects] = useState<Record<string, string>>({});
  const [leads, setLeads] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isCloning, setIsCloning] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<{
    type: "delete" | "clone";
    quote: Quotation;
  } | null>(null);

  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [quotesRes, projectsRes, leadsRes] = await Promise.all([
          fetch("/api/quotation"),
          fetch("/api/projects"),
          fetch("/api/leads"),
        ]);

        const quotesData = await quotesRes.json();
        const projectsData = await projectsRes.json();
        const leadsData = await leadsRes.json();

        const projectMap: Record<string, string> = {};
        if (Array.isArray(projectsData)) {
          projectsData.forEach((p: Project) => {
            projectMap[p.id] = p.name;
          });
        }

        const leadMap: Record<string, string> = {};
        if (Array.isArray(leadsData)) {
          leadsData.forEach((l: Lead) => {
            leadMap[l.id] = l.name;
          });
        }

        setQuotations(quotesData);
        setProjects(projectMap);
        setLeads(leadMap);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleDelete = (id: string, e: React.MouseEvent, quote: Quotation) => {
    e.stopPropagation();
    setActiveAction({ type: "delete", quote });
  };

  const handleClone = (original: Quotation, e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveAction({ type: "clone", quote: original });
  };

  const handleExecuteAction = async () => {
    if (!activeAction) return;
    const { type, quote } = activeAction;
    const id = quote.id;

    if (type === "delete") {
      setIsDeleting(id);
      const toastId = toast.loading("Executing deletion protocol...");
      try {
        const res = await fetch(`/api/quotation/${id}`, { method: "DELETE" });
        if (res.ok) {
          setQuotations((prev) => prev.filter((q) => q.id !== id));
          toast.success("Quotation record erased", { id: toastId });
        } else {
          toast.error("Failed to delete quotation", { id: toastId });
        }
      } catch (_e) {
        toast.error("Internal delete error", { id: toastId });
      } finally {
        setIsDeleting(null);
        setActiveAction(null);
      }
    } else if (type === "clone") {
      setIsCloning(id);
      const toastId = toast.loading("Duplicating financial projection...");
      try {
        const cloneData = { ...(quote as unknown as Record<string, unknown>) };
        ["id", "PK", "SK", "createdAt", "updatedAt", "GSI1PK", "GSI1SK"].forEach(
          (key) => delete cloneData[key]
        );

        const res = await fetch("/api/quotation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...cloneData,
            status: "draft",
            version: (quote.version || 1) + 1,
          }),
        });

        if (res.ok) {
          const cloned = await res.json();
          setQuotations((prev) => [cloned, ...prev]);
          toast.success("Quotation cloned successfully", { id: toastId });
        } else {
          toast.error("Clone operation failed", { id: toastId });
        }
      } catch (_e) {
        toast.error("Internal cloning error", { id: toastId });
      } finally {
        setIsCloning(null);
        setActiveAction(null);
      }
    }
  };

  const getClientName = (q: Quotation) =>
    (q.projectId ? projects[q.projectId] : undefined) ||
    (q.leadId ? leads[q.leadId] : undefined) ||
    "Unknown Client";

  const filteredQuotations = quotations.filter((q) => {
    const name = getClientName(q).toLowerCase();
    return name.includes(search.toLowerCase()) || q.id.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <PageLayout
      title="Quotations"
      description="Manage project quotations and financial drafts."
      actions={
        <Button asChild>
          <Link href="/quotation/new">
            <Plus className="size-4" />
            Create Quotation
          </Link>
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
      ) : filteredQuotations.length === 0 ? (
        <EmptyTable label="Quotations" onAction={() => router.push("/quotation/new")} />
      ) : (
        <ResponsiveView
          desktop={
            <Table>
              <TableHeader>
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
                      className="group hover:bg-[#212436]/50 transition-colors cursor-pointer"
                      onClick={() => router.push(`/quotation/${quote.id}`)}
                    >
                      <TableCell className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#212436] flex items-center justify-center shrink-0 border border-[#2A2D3E] text-[#9498B8]">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <div className="font-bold text-[#F0F2FA] leading-tight underline hover:text-zinc-600 transition-colors">
                                {getClientName(quote)}
                              </div>
                              <span
                                className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${
                                  quote.projectId
                                    ? "bg-indigo-500/20 text-indigo-400"
                                    : "bg-orange-500/20 text-orange-400"
                                }`}
                              >
                                {quote.projectId ? "Project" : "Lead"}
                              </span>
                            </div>
                            <div className="text-[10px] text-[#9498B8] font-mono mt-0.5">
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
                          dot={false}
                          label={quote.status.replace("_", " ")}
                          variant={
                            quote.status === "approved"
                              ? "green"
                              : quote.status === "rejected"
                                ? "red"
                                : quote.status === "draft"
                                  ? "blue"
                                  : quote.status === "on_hold"
                                    ? "yellow"
                                    : "zinc"
                          }
                          className="h-6"
                        />
                      </TableCell>
                      <TableCell className="font-bold text-[#F0F2FA] tabular-nums text-right px-6">
                        ₹{(quote.finalPrice || quote.total || 0).toLocaleString()}
                      </TableCell>
                      <TableCell className="px-6 text-[10px] text-[#9498B8] font-bold uppercase tracking-widest">
                        {quote.validUntil
                          ? new Date(quote.validUntil).toLocaleDateString("en-US", {
                              month: "short",
                              day: "2-digit",
                              year: "numeric",
                            })
                          : "--"}
                      </TableCell>
                      <TableCell className="text-right pr-6" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title="Clone Projection"
                            disabled={isCloning === quote.id}
                            className="text-zinc-400 bg-zinc-50 hover:text-[#F0F2FA] hover:bg-zinc-100 transition-colors"
                            onClick={(e) => handleClone(quote, e)}
                          >
                            {isCloning === quote.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title="Edit Draft"
                            className="text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                            asChild
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Link href={`/quotation/new?id=${quote.id}`}>
                              <Edit2 className="w-3.5 h-3.5" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            title="Delete Permanently"
                            disabled={isDeleting === quote.id}
                            className="text-rose-600 bg-rose-50 hover:bg-rose-100 transition-colors"
                            onClick={(e) => handleDelete(quote.id, e, quote)}
                          >
                            {isDeleting === quote.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Trash className="w-3.5 h-3.5" />
                            )}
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
              title={getClientName(quote)}
              subtitle={`${quote.projectId ? "Project" : "Lead"} · v${quote.version}`}
              headerIcon={<FileText className="h-5 w-5 text-[#9498B8]" />}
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
                    disabled={isCloning === quote.id}
                    className="text-zinc-400 bg-zinc-50"
                    onClick={(e) => handleClone(quote, e)}
                  >
                    {isCloning === quote.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-indigo-600 bg-indigo-50"
                    asChild
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Link href={`/quotation/new?id=${quote.id}`}>
                      <Edit2 className="w-3.5 h-3.5" />
                    </Link>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    disabled={isDeleting === quote.id}
                    className="text-rose-600 bg-rose-50"
                    onClick={(e) => handleDelete(quote.id, e, quote)}
                  >
                    {isDeleting === quote.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash className="w-3.5 h-3.5" />
                    )}
                  </Button>
                </div>
              }
              onClick={() => router.push(`/quotation/${quote.id}`)}
            />
          ))}
        />
      )}

      <Dialog open={!!activeAction} onOpenChange={() => setActiveAction(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {activeAction?.type === "delete" ? "Confirm Deletion" : "Clone Quotation"}
            </DialogTitle>
            <DialogDescription>
              {activeAction?.type === "delete"
                ? "This action is irreversible. The financial projection will be permanently removed from the archives."
                : "A new draft instance of this projection will be generated with a version increment."}
            </DialogDescription>
          </DialogHeader>
          <div className="py-6">
            <div className="p-4 rounded-2xl bg-[#212436] border border-[#2A2D3E]">
              <div className="text-[10px] font-black uppercase tracking-widest text-[#9498B8] mb-1">
                Target Project
              </div>
              <div className="font-bold text-[#F0F2FA]">
                {activeAction ? getClientName(activeAction.quote) : "Unknown Client"}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setActiveAction(null)}>
              Cancel
            </Button>
            <Button
              className={cn(
                activeAction?.type === "delete" ? "bg-rose-600 hover:bg-rose-700" : "bg-zinc-900"
              )}
              onClick={handleExecuteAction}
            >
              {activeAction?.type === "delete" ? "Confirm Erase" : "Generate Clone"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
}
