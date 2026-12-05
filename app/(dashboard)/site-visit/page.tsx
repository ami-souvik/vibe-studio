"use client";

import { useEffect, useState } from "react";
import { SiteVisitDraft } from "@/types";
import {
  Button,
  EmptyState,
  MobileCard,
  PageLayout,
  ResponsiveView,
  StatusBadge,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@polaris-frame/ui";
import { MapPin, Trash, Home, Eye, Ghost, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DeleteSiteVisitDialog } from "@/components/site-visit/delete-visit-dialog";

export default function SiteVisitsPage() {
  const [visits, setVisits] = useState<SiteVisitDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedVisit, setSelectedVisit] = useState<SiteVisitDraft | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/site-visit")
      .then((res) => res.json())
      .then((data) => {
        setVisits(Array.isArray(data) ? data : []);
        setLoading(false);
      });
  }, []);

  const handleDeleteClick = (visit: SiteVisitDraft, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedVisit(visit);
    setIsDeleteDialogOpen(true);
  };

  const onDeleteSuccess = (deletedId: string) => {
    setVisits(visits.filter((v) => v.id !== deletedId));
  };

  return (
    <PageLayout
      title={
        <span className="inline-flex items-center gap-2">
          <MapPin size={18} />
          Site Visits
        </span>
      }
    >
      {loading ? (
        <div className="py-20 text-center text-sm text-[#616161] animate-pulse">
          Surveying archives...
        </div>
      ) : visits.length === 0 ? (
        <EmptyState
          icon={<Ghost className="h-6 w-6" />}
          title="No surveys yet"
          description="Get started by creating your first property survey from a lead."
          action={
            <Button variant="primary" onClick={() => router.push("/leads")}>
              <Plus className="h-3.5 w-3.5" />
              Open Leads
            </Button>
          }
        />
      ) : (
        <ResponsiveView
          desktop={
            <TableCard>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Location</TableHead>
                    <TableHead>Property</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead align="right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visits.map((visit) => (
                    <TableRow
                      key={visit.id}
                      clickable
                      onClick={() => router.push(`/site-visit/${visit.id}`)}
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/8 bg-[#f7f7f7] text-[#616161]">
                            <MapPin className="h-4 w-4" />
                          </div>
                          <div>
                            <Link
                              href={`/site-visit/${visit.id}`}
                              onClick={(e) => e.stopPropagation()}
                              className="font-semibold text-[#101010] no-underline hover:underline"
                            >
                              {visit.propertyInfo.location}
                            </Link>
                            <div className="mt-0.5 font-mono text-[11px] text-[#8a8a8a]">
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
                          />
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#616161]">
                            {visit.propertyInfo.type}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs text-[#616161]">
                          {visit.propertyInfo.area} sqft
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={visit.projectId ? "Project" : "Lead"}
                          variant={visit.projectId ? "blue" : "purple"}
                        />
                      </TableCell>
                      <TableCell align="right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/site-visit/${visit.id}`);
                            }}
                            title="View Details"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="danger-soft"
                            size="sm"
                            onClick={(e) => handleDeleteClick(visit, e)}
                            title="Delete Survey"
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
          mobile={visits.map((visit) => (
            <MobileCard
              key={visit.id}
              title={visit.propertyInfo.location}
              subtitle={`${visit.propertyInfo.bhk} BHK • ${visit.propertyInfo.type}`}
              headerIcon={<Home className="h-5 w-5" />}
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
                    variant="secondary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/site-visit/${visit.id}`);
                    }}
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="danger-soft"
                    size="sm"
                    onClick={(e) => handleDeleteClick(visit, e)}
                  >
                    <Trash className="h-3.5 w-3.5" />
                  </Button>
                </div>
              }
              onClick={() => router.push(`/site-visit/${visit.id}`)}
            />
          ))}
        />
      )}

      {selectedVisit && (
        <DeleteSiteVisitDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          visit={selectedVisit}
          onSuccess={onDeleteSuccess}
        />
      )}
    </PageLayout>
  );
}
