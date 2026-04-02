"use client";

import { useEffect, useState } from "react";
import { SiteVisitDraft } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MapPin, Plus, Trash, Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { ResponsiveView } from "@/components/dashboard/responsive-view";
import { EmptyTable } from "@/components/layout/empty-table";

export default function SiteVisitsPage() {
  const [visits, setVisits] = useState<SiteVisitDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/site-visit")
      .then((res) => res.json())
      .then((data) => {
        setVisits(data);
        setLoading(false);
      });
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Are you sure you want to permanently delete this survey record?")) return;
    try {
      const res = await fetch(`/api/site-visit/${id}`, { method: "DELETE" });
      if (res.ok) {
        setVisits(visits.filter((v) => v.id !== id));
        toast.success("Survey record purged");
      } else {
        toast.error("Failed to delete record");
      }
    } catch (e) {
      console.error(e);
      toast.error("Internal delete error");
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title="Property Surveys"
        description="Log and track on-field property measurements and requirements."
        actions={
          <Button asChild className="rounded-full">
            <Link href="/leads">
              <Plus className="w-4 h-4 mr-2" />
              New Survey
            </Link>
          </Button>
        }
      />

      {loading ? (
        <div className="py-20 text-center animate-pulse text-slate-400 font-medium tracking-widest uppercase text-xs">
          Surveying archives...
        </div>
      ) : visits.length === 0 ? (
        <EmptyTable label="Surveys" onAction={() => router.push("/leads")} />
      ) : (
        <ResponsiveView
          desktop={
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
              <Table>
                <TableHeader className="bg-slate-50/50 border-b border-slate-100">
                  <TableRow>
                    <TableHead className="font-bold py-4 pl-6 text-zinc-900">Location</TableHead>
                    <TableHead className="font-bold text-zinc-900">Property</TableHead>
                    <TableHead className="font-bold text-center text-zinc-900">Reference</TableHead>
                    <TableHead className="text-right pr-6 font-bold text-zinc-900">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visits.map((visit) => (
                    <TableRow
                      key={visit.id}
                      className="hover:bg-slate-50/50 transition-colors group cursor-pointer"
                      onClick={() => router.push(`/site-visit/${visit.id}`)}
                    >
                      <TableCell className="py-6 font-bold text-zinc-900 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 text-slate-400">
                            <MapPin className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm">{visit.propertyInfo.location}</div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                              {visit.id.slice(0, 12).toUpperCase()}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <StatusBadge
                            label={`${visit.propertyInfo.bhk} BHK`}
                            variant="zinc"
                            dot={false}
                            className="bg-slate-50 text-[10px]"
                          />
                          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">
                            {visit.propertyInfo.type}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-1 font-bold">
                          {visit.propertyInfo.area} sqft
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <StatusBadge
                          label={visit.projectId ? "Project" : "Lead"}
                          variant={visit.projectId ? "blue" : "purple"}
                        />
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-slate-300 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all rounded-full"
                          onClick={(e) => handleDelete(visit.id, e)}
                        >
                          <Trash className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          }
          mobile={visits.map((visit) => (
            <MobileCard
              key={visit.id}
              title={visit.propertyInfo.location}
              subtitle={`${visit.propertyInfo.bhk} BHK • ${visit.propertyInfo.type}`}
              headerIcon={<Home className="h-5 w-5 text-slate-400" />}
              status={
                <StatusBadge
                  label={visit.projectId ? "Project" : "Lead"}
                  variant={visit.projectId ? "blue" : "purple"}
                />
              }
              details={[
                { label: "Total Area", value: `${visit.propertyInfo.area} sqft` },
                { label: "Created", value: new Date(visit.createdAt).toLocaleDateString() },
              ]}
              actions={
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-slate-300 rounded-full"
                    onClick={(e) => handleDelete(visit.id, e)}
                  >
                    <Trash className="w-4 h-4" />
                  </Button>
                </div>
              }
              onClick={() => router.push(`/site-visit/${visit.id}`)}
            />
          ))}
        />
      )}
    </PageContainer>
  );
}
