"use client";

import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Quotation, Project, Lead } from "@/types";
import { Plus, Search, FileText, Trash, Edit2, Copy, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function QuotationPage() {
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [projects, setProjects] = useState<Record<string, string>>({});
  const [leads, setLeads] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Quotation | null>(null);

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

  const handleDelete = (_id: string, e: React.MouseEvent, quote: Quotation) => {
    e.stopPropagation();
    setDeleteTarget(quote);
  };

  const handleClone = (original: Quotation, e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/quotation/new?cloneId=${original.id}`);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const id = deleteTarget.id;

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
    } catch {
      toast.error("Internal delete error", { id: toastId });
    } finally {
      setIsDeleting(null);
      setDeleteTarget(null);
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
        <Button onClick={() => router.push("/quotation/new")}>
          <Plus className="size-4" />
          Create Quotation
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
      ) : filteredQuotations.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="No quotations found"
          description="Create a quotation to share an itemized cost estimate."
          action={
            <Button onClick={() => router.push("/quotation/new")}>
              <Plus className="h-4 w-4" />
              Create Quotation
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
                    <TableHead className="px-6">Project Archive</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead align="right" className="px-6">
                      Valuation (INR)
                    </TableHead>
                    <TableHead className="px-6">Expiry</TableHead>
                    <TableHead align="right" className="pr-6">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredQuotations
                    .sort(
                      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                    )
                    .map((quote) => (
                      <TableRow
                        key={quote.id}
                        clickable
                        className="group"
                        onClick={() => router.push(`/quotation/${quote.id}`)}
                      >
                        <TableCell className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/8 bg-[#f2f2f2] text-[#616161]">
                              <FileText className="h-4 w-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <div className="font-semibold leading-tight text-[#101010] group-hover:underline">
                                  {getClientName(quote)}
                                </div>
                                <Badge tone={quote.projectId ? "purple" : "info"}>
                                  {quote.projectId ? "Project" : "Lead"}
                                </Badge>
                              </div>
                              <div className="mt-0.5 font-mono text-[11px] text-[#616161]">
                                {quote.id.slice(0, 12).toUpperCase()}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell muted className="font-mono text-xs">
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
                          />
                        </TableCell>
                        <TableCell numeric align="right" className="px-6 font-semibold">
                          ₹{(quote.finalPrice || quote.total || 0).toLocaleString()}
                        </TableCell>
                        <TableCell muted className="px-6 text-xs font-medium uppercase">
                          {quote.validUntil
                            ? new Date(quote.validUntil).toLocaleDateString("en-US", {
                                month: "short",
                                day: "2-digit",
                                year: "numeric",
                              })
                            : "--"}
                        </TableCell>
                        <TableCell
                          align="right"
                          className="pr-6"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex justify-end gap-1.5">
                            <Button
                              variant="subtle"
                              size="sm"
                              title="Clone Projection"
                              onClick={(e) => handleClone(quote, e)}
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="subtle"
                              size="sm"
                              title="Edit Draft"
                              onClick={(e) => {
                                e.stopPropagation();
                                router.push(`/quotation/new?id=${quote.id}`);
                              }}
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              variant="danger-soft"
                              size="sm"
                              title="Delete Permanently"
                              disabled={isDeleting === quote.id}
                              onClick={(e) => handleDelete(quote.id, e, quote)}
                            >
                              {isDeleting === quote.id ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Trash className="h-3.5 w-3.5" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableCard>
          }
          mobile={filteredQuotations.map((quote) => (
            <MobileCard
              key={quote.id}
              title={getClientName(quote)}
              subtitle={`${quote.projectId ? "Project" : "Lead"} · v${quote.version}`}
              headerIcon={<FileText className="h-5 w-5 text-[#616161]" />}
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
                    variant="subtle"
                    size="sm"
                    aria-label="Clone quotation"
                    onClick={(e) => handleClone(quote, e)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="subtle"
                    size="sm"
                    aria-label="Edit quotation"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/quotation/new?id=${quote.id}`);
                    }}
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="danger-soft"
                    size="sm"
                    disabled={isDeleting === quote.id}
                    aria-label="Delete quotation"
                    onClick={(e) => handleDelete(quote.id, e, quote)}
                  >
                    {isDeleting === quote.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash className="h-3.5 w-3.5" />
                    )}
                  </Button>
                </div>
              }
              onClick={() => router.push(`/quotation/${quote.id}`)}
            />
          ))}
        />
      )}

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              This action is irreversible. The financial projection will be permanently removed from
              the archives.
            </DialogDescription>
          </DialogHeader>
          <div className="py-2">
            <div className="rounded-xl border border-black/8 bg-[#f7f7f7] p-4">
              <div className="mb-1 text-xs font-medium uppercase tracking-wider text-[#616161]">
                Target Project
              </div>
              <div className="font-semibold text-[#101010]">
                {deleteTarget ? getClientName(deleteTarget) : "Unknown Client"}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Confirm Erase
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
}
