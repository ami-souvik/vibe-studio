"use client";

import { useState } from "react";
import {
  Button,
  Card,
  EmptyState,
  Input,
  MobileCard,
  PageHeader,
  ResponsiveView,
  Select,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@polaris-frame/ui";
import { Lead } from "@/types";
import { Plus, Phone, MessageCircle, Search, Edit2, User, Ghost } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LeadDialog } from "@/components/leads/lead-dialog";
import { cn } from "@/lib/utils";

interface LeadsClientProps {
  initialLeads: Lead[];
}

export function LeadsClient({ initialLeads }: LeadsClientProps) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [fetching, setFetching] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const router = useRouter();

  const applyFilters = async (
    newSearch = search,
    newStatus = statusFilter,
    newSource = sourceFilter
  ) => {
    setFetching(true);
    try {
      const query = new URLSearchParams();
      if (newSearch) query.set("search", newSearch);
      if (newStatus !== "all") query.set("status", newStatus);
      if (newSource !== "all") query.set("source", newSource);
      const res = await fetch(`/api/leads?${query.toString()}`);
      const data: Lead[] = await res.json();
      setLeads(data);
    } finally {
      setFetching(false);
    }
  };

  const handleSearch = (val: string) => {
    setSearch(val);
    applyFilters(val, statusFilter, sourceFilter);
  };

  const handleStatus = (val: string) => {
    setStatusFilter(val);
    applyFilters(search, val, sourceFilter);
  };

  const handleSource = (val: string) => {
    setSourceFilter(val);
    applyFilters(search, statusFilter, val);
  };

  const isOverdue = (date?: string) => !!date && new Date(date) < new Date();

  return (
    <>
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <User size={18} />
            Leads
          </span>
        }
        actions={
          <>
            <Button variant="primary" onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              Add Lead
            </Button>
            <LeadDialog
              open={isCreateDialogOpen}
              onOpenChange={setIsCreateDialogOpen}
              onSuccess={(newLead) => setLeads([newLead, ...leads])}
            />
          </>
        }
      />

      {/* ── Filter bar ── */}
      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <div className="min-w-[200px] flex-1 sm:max-w-xs">
          <Input
            placeholder="Search by name or phone..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-36">
            <Select value={statusFilter} onChange={(e) => handleStatus(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="converted">Converted</option>
              <option value="rejected">Rejected</option>
            </Select>
          </div>

          <div className="w-40">
            <Select value={sourceFilter} onChange={(e) => handleSource(e.target.value)}>
              <option value="all">All Sources</option>
              <option value="facebook_ads">Facebook Ads</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="referral">Referral</option>
              <option value="other">Other</option>
            </Select>
          </div>
        </div>
      </div>

      {fetching ? (
        <div className="py-16 text-center text-sm text-[#616161] animate-pulse">Filtering...</div>
      ) : leads.length === 0 ? (
        <EmptyState
          icon={<Ghost className="h-6 w-6" />}
          title="No leads yet"
          description="Get started by creating your first entry."
          action={
            <Button variant="primary" onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              New leads
            </Button>
          }
        />
      ) : (
        <ResponsiveView
          desktop={
            <Card padded={false} className="overflow-hidden">
              <Table>
                <TableHeader>
                  <tr>
                    <TableHead>Lead Name</TableHead>
                    <TableHead>Contact Info</TableHead>
                    <TableHead>Source</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Follow-up</TableHead>
                    <TableHead className="pr-5 text-right">Actions</TableHead>
                  </tr>
                </TableHeader>
                <TableBody>
                  {leads.map((lead) => (
                    <TableRow
                      key={lead.id}
                      className="cursor-pointer"
                      onClick={() => router.push(`/leads/${lead.id}`)}
                    >
                      <TableCell>
                        <Link href={`/leads/${lead.id}`} onClick={(e) => e.stopPropagation()}>
                          <div className="font-semibold text-[#101010] transition-colors hover:text-[#005bd3]">
                            {lead.name}
                          </div>
                        </Link>
                        <div className="mt-0.5 font-mono text-xs text-[#8a8a8a]">
                          {lead.id.slice(0, 8)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-[13px] font-medium text-[#101010]">{lead.phone}</div>
                        {lead.email && (
                          <div className="mt-0.5 text-xs text-[#616161]">{lead.email}</div>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={lead.source?.replace("_", " ") || "Referral"}
                          variant="zinc"
                          dot={false}
                        />
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={lead.status}
                          variant={
                            lead.status === "converted"
                              ? "green"
                              : lead.status === "rejected"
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
                              className={`text-[13px] font-medium ${isOverdue(lead.next_follow_up) ? "text-[#b91c1c]" : "text-[#101010]"}`}
                            >
                              {new Date(lead.next_follow_up).toLocaleDateString()}
                            </span>
                            <span className="text-xs text-[#8a8a8a]">Next</span>
                          </div>
                        ) : (
                          <span className="text-xs italic text-[#8a8a8a]">No task</span>
                        )}
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <a
                            href={`tel:${lead.phone}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#d6f2ff] text-[#0d5c82] transition-opacity hover:opacity-80"
                            aria-label={`Call ${lead.name}`}
                          >
                            <Phone className="h-3.5 w-3.5" />
                          </a>
                          <a
                            href={`https://wa.me/${(lead.phone || "").replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#dcfce7] text-[#166534] transition-opacity hover:opacity-80"
                            aria-label={`WhatsApp ${lead.name}`}
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                          </a>
                          <Link
                            href={`/leads/${lead.id}`}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#f2f2f2] text-[#616161] transition-colors hover:bg-[#e5e5e5] hover:text-[#101010]"
                            aria-label={`Edit ${lead.name}`}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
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
                      : lead.status === "rejected"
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
                        isOverdue(lead.next_follow_up) ? "text-[#b91c1c]" : "text-[#101010]"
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
                  <a
                    href={`tel:${lead.phone}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#d6f2ff] text-[#0d5c82]"
                    aria-label={`Call ${lead.name}`}
                  >
                    <Phone className="h-3.5 w-3.5" />
                  </a>
                  <a
                    href={`https://wa.me/${(lead.phone || "").replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#dcfce7] text-[#166534]"
                    aria-label={`WhatsApp ${lead.name}`}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                  </a>
                </div>
              }
              onClick={() => router.push(`/leads/${lead.id}`)}
            />
          ))}
        />
      )}
    </>
  );
}
