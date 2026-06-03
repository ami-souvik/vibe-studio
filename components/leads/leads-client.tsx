"use client";

import { useState } from "react";
import { PageLayout } from "shared";
import { Button } from "shared";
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
import { Leaf, Phone, MessageCircle, Search, Edit2 } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LeadDialog } from "@/components/leads/lead-dialog";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { ResponsiveView } from "@/components/dashboard/responsive-view";
import { EmptyTable } from "@/components/layout/empty-table";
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
    <PageLayout
      title="Leads Overview"
      description="Manage and track your customer conversions."
      actions={
        <>
          <Button onClick={() => setIsCreateDialogOpen(true)}>
            <Leaf className="w-4 h-4" />
            Add Lead
          </Button>
          <LeadDialog
            open={isCreateDialogOpen}
            onOpenChange={setIsCreateDialogOpen}
            onSuccess={(newLead) => setLeads([newLead, ...leads])}
          />
        </>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5">
        <div className="relative col-span-1 md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C6080]" />
          <Input
            placeholder="Search by name or phone..."
            className="pl-10"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onValueChange={handleStatus}>
          <SelectTrigger>
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="contacted">Contacted</SelectItem>
            <SelectItem value="qualified">Qualified</SelectItem>
            <SelectItem value="converted">Converted</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sourceFilter} onValueChange={handleSource}>
          <SelectTrigger>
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

      {fetching ? (
        <div className="py-16 text-center text-[#5C6080] animate-pulse text-sm">Filtering...</div>
      ) : leads.length === 0 ? (
        <EmptyTable label="Leads" onAction={() => setIsCreateDialogOpen(true)} />
      ) : (
        <ResponsiveView
          desktop={
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lead Name</TableHead>
                  <TableHead>Contact Info</TableHead>
                  <TableHead>Source</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Follow-up</TableHead>
                  <TableHead className="text-right pr-5">Actions</TableHead>
                </TableRow>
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
                        <div className="font-semibold text-[#F0F2FA] hover:text-[#7FA3FF] transition-colors">
                          {lead.name}
                        </div>
                      </Link>
                      <div className="text-xs text-[#5C6080] font-mono mt-0.5">
                        {lead.id.slice(0, 8)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-medium text-[#F0F2FA]">{lead.phone}</div>
                      {lead.email && (
                        <div className="text-xs text-[#9498B8] mt-0.5">{lead.email}</div>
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
                            className={`text-sm font-medium ${isOverdue(lead.next_follow_up) ? "text-[#F87171]" : "text-[#F0F2FA]"}`}
                          >
                            {new Date(lead.next_follow_up).toLocaleDateString()}
                          </span>
                          <span className="text-xs text-[#5C6080]">Next</span>
                        </div>
                      ) : (
                        <span className="text-sm text-[#5C6080] italic">No task</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right pr-5">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-[#5CA8FF] bg-[#1B2F52] hover:bg-[#1B2F52]/80"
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
                          className="text-[#4ADE80] bg-[#172E22] hover:bg-[#172E22]/80"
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
                          className="text-[#9498B8] hover:text-[#F0F2FA] hover:bg-[#212436]"
                          asChild
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Link href={`/leads/${lead.id}`}>
                            <Edit2 className="w-4 h-4" />
                          </Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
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
                        isOverdue(lead.next_follow_up) ? "text-[#F87171]" : "text-[#F0F2FA]"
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
                    variant="ghost"
                    size="icon-sm"
                    className="text-[#5CA8FF] bg-[#1B2F52]"
                    asChild
                  >
                    <a href={`tel:${lead.phone}`}>
                      <Phone className="w-4 h-4" />
                    </a>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-[#4ADE80] bg-[#172E22]"
                    asChild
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
    </PageLayout>
  );
}
