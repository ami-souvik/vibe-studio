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
import {
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/core";
import { Lead } from "@/types";
import { Plus, Phone, MessageCircle, Search, Trash } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LeadDialog } from "@/components/leads/lead-dialog";
import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { ResponsiveView } from "@/components/dashboard/responsive-view";
import { EmptyTable } from "@/components/layout/empty-table";
import { cn } from "@/lib/utils";

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const router = useRouter();

  useEffect(() => {
    const query = new URLSearchParams();
    if (search) query.set("search", search);
    if (statusFilter !== "all") query.set("status", statusFilter);
    if (sourceFilter !== "all") query.set("source", sourceFilter);

    fetch(`/api/leads?${query.toString()}`)
      .then((res) => res.json())
      .then((data: Lead[]) => {
        setLeads(data);
        setLoading(false);
      });
  }, [search, statusFilter, sourceFilter]);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this lead?")) return;
    try {
      const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
      if (res.ok) {
        setLeads(leads.filter((l) => l.id !== id));
        toast.success("Lead record purged");
      } else {
        toast.error("Failed to delete record");
      }
    } catch (e) {
      console.error(e);
      toast.error("Internal delete error");
    }
  };

  const isOverdue = (date?: string) => {
    if (!date) return false;
    return new Date(date) < new Date();
  };

  return (
    <PageContainer>
      <PageHeader
        title="Leads Pipeline"
        description="Manage and track your customer conversions."
        actions={
          <>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Capture New Lead
            </Button>
            <LeadDialog
              open={isCreateDialogOpen}
              onOpenChange={setIsCreateDialogOpen}
              onSuccess={(newLead) => setLeads([newLead, ...leads])}
            />
          </>
        }
      />

      {/* Filters Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative col-span-1 md:col-span-2">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or phone..."
            className="pl-10 h-12 md:h-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val)}>
          <SelectTrigger className="h-12 md:h-10">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="contacted">Contacted</SelectItem>
            <SelectItem value="qualified">Qualified</SelectItem>
            <SelectItem value="converted">Converted</SelectItem>
            <SelectItem value="lost">Lost</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sourceFilter} onValueChange={(val) => setSourceFilter(val)}>
          <SelectTrigger className="h-12 md:h-10">
            <SelectValue placeholder="All Sources" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sources</SelectItem>
            <SelectItem value="facebook_ads">Facebook Ads</SelectItem>
            <SelectItem value="whatsapp">WhatsApp</SelectItem>
            <SelectItem value="referral">Referral</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <div className="py-20 text-center animate-pulse text-slate-400">Loading pipeline...</div>
      ) : leads.length === 0 ? (
        <EmptyTable label="Leads" onAction={() => setIsCreateDialogOpen(true)} />
      ) : (
        <ResponsiveView
          desktop={
            <div className="bg-white border border-slate-100 rounded-none overflow-hidden">
              <Table>
                <TableHeader className="bg-slate-50/50 border-b">
                  <TableRow>
                    <TableHead>Lead Name</TableHead>
                    <TableHead>Contact Info</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Follow-up</TableHead>
                    <TableHead className="text-right pr-6">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {leads.map((lead) => (
                    <TableRow
                      key={lead.id}
                      className="group hover:bg-slate-50/10 transition-colors cursor-pointer"
                      onClick={() => router.push(`/leads/${lead.id}`)}
                    >
                      <TableCell>
                        <div className="font-bold text-slate-900">{lead.name}</div>
                        <div className="text-[10px] text-slate-300 font-mono">
                          {lead.id.slice(0, 8)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-semibold text-slate-700">{lead.phone}</div>
                        {lead.email && (
                          <div className="text-[10px] text-slate-400 font-medium">{lead.email}</div>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={lead.source?.replace("_", " ") || "Referral"}
                          variant="zinc"
                          dot={false}
                          className="bg-transparent border-slate-100"
                        />
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={lead.status}
                          variant={
                            lead.status === "converted"
                              ? "green"
                              : lead.status === "lost"
                                ? "red"
                                : lead.status === "new"
                                  ? "yellow"
                                  : lead.status === "contacted"
                                    ? "blue"
                                    : "purple"
                          }
                        />
                      </TableCell>
                      <TableCell>
                        {lead.next_follow_up ? (
                          <div className="flex flex-col">
                            <span
                              className={`text-xs font-bold ${isOverdue(lead.next_follow_up) ? "text-red-500" : "text-slate-500"}`}
                            >
                              {new Date(lead.next_follow_up).toLocaleDateString()}
                            </span>
                            <span className="text-[10px] text-slate-300 font-bold uppercase tracking-tighter">
                              Next
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-300 italic">No task</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-blue-600 bg-blue-50"
                            asChild
                            onClick={(e) => e.stopPropagation()}
                          >
                            <a href={`tel:${lead.phone}`}>
                              <Phone className="w-4 h-4" />
                            </a>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-green-600 bg-green-50"
                            asChild
                            onClick={(e) => e.stopPropagation()}
                          >
                            <a
                              href={`https://wa.me/${(lead.phone || "").replace(/\D/g, "")}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            className="text-slate-300 hover:text-red-600 hover:bg-red-50"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(lead.id);
                            }}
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
          mobile={leads.map((lead) => (
            <MobileCard
              key={lead.id}
              title={lead.name}
              subtitle={lead.id.slice(0, 8).toUpperCase()}
              status={
                <StatusBadge
                  label={lead.status}
                  variant={
                    lead.status === "converted"
                      ? "green"
                      : lead.status === "lost"
                        ? "red"
                        : lead.status === "new"
                          ? "yellow"
                          : lead.status === "contacted"
                            ? "blue"
                            : "purple"
                  }
                />
              }
              details={[
                { label: "Contact", value: lead.phone },
                {
                  label: "Follow Up",
                  value: (
                    <span
                      className={cn(
                        isOverdue(lead.next_follow_up) ? "text-red-500" : "text-slate-900"
                      )}
                    >
                      {lead.next_follow_up
                        ? new Date(lead.next_follow_up).toLocaleDateString()
                        : "-"}
                    </span>
                  ),
                },
                { label: "Source", value: lead.source?.replace("_", " ") || "Referral" },
              ]}
              actions={
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className="rounded-full h-8 w-8 text-blue-600 border-blue-100"
                    asChild
                    onClick={(e) => e.stopPropagation()}
                  >
                    <a href={`tel:${lead.phone}`}>
                      <Phone className="w-4 h-4" />
                    </a>
                  </Button>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className="rounded-full h-8 w-8 text-green-600 border-green-100"
                    asChild
                    onClick={(e) => e.stopPropagation()}
                  >
                    <a
                      href={`https://wa.me/${(lead.phone || "").replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </a>
                  </Button>
                </div>
              }
              onClick={() => router.push(`/leads/${lead.id}`)}
            />
          ))}
        />
      )}
    </PageContainer>
  );
}
