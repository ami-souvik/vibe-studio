"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SiteVisitDraft } from "@/types";
import {
  Badge,
  Button,
  DetailPageSkeleton,
  EmptyState,
  PageLayout,
  Section,
  SectionContent,
  SectionHeader,
  StatusBadge,
} from "@polaris-frame/ui";
import {
  ArrowLeft,
  Home,
  MapPin,
  CheckCircle,
  Clock,
  PlusCircle,
  Calendar,
  Edit,
  FileText,
  Palette,
} from "lucide-react";
import { DocumentSection } from "@/components/documents/document-section";
import { toast } from "sonner";

export default function SiteVisitDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [visit, setVisit] = useState<SiteVisitDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    fetch(`/api/site-visit/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setVisit(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  const updateSiteVisitDocs = async (documents: import("@/types").DocumentItem[]) => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/site-visit/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documents }),
      });
      if (res.ok) {
        const updated = await res.json();
        setVisit(updated);
      } else {
        throw new Error("Failed to update");
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to update documents");
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading) return <DetailPageSkeleton />;

  if (!visit)
    return (
      <PageLayout
        title="Site Visit Not Found"
        actions={
          <Button variant="secondary" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        }
      >
        <EmptyState
          icon={<Home className="h-6 w-6" />}
          title="Site visit not found"
          description="This property survey may have been removed."
        />
      </PageLayout>
    );

  return (
    <PageLayout
      title={visit.propertyInfo?.location || "Site Visit"}
      description={`Recorded on ${new Date(visit.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`}
      actions={
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="size-4" /> Back
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.push(`/site-visit/new?id=${visit.id}`)}
          >
            <Edit className="size-4" /> Edit
          </Button>
          {!visit.projectId && (
            <Button
              size="sm"
              onClick={() => router.push(`/projects/new?fromSiteVisit=${visit.id}`)}
            >
              <PlusCircle className="size-4" />
              Convert to Project
            </Button>
          )}
        </div>
      }
    >
      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-3 pb-6">
        <div className="flex items-center gap-1.5 text-sm text-[#616161]">
          <Calendar className="h-4 w-4 text-[#616161]" />
          <span>
            {new Date(visit.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
        {visit.timeline && (
          <div className="flex items-center gap-1.5 text-sm text-[#616161]">
            <Clock className="h-4 w-4 text-[#616161]" />
            <span>{visit.timeline}</span>
          </div>
        )}
        {visit.leadId && (
          <StatusBadge
            label={`SY-${visit.leadId.slice(-6).toUpperCase()}`}
            variant="blue"
            dot={false}
          />
        )}
        {visit.projectId && <StatusBadge label="Linked to Project" variant="green" dot={false} />}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Main Content */}
        <div className="space-y-6 lg:col-span-8">
          {/* Property Summary */}
          <Section>
            <SectionHeader icon={<Home className="h-4 w-4" />} title="Property Details" />
            <SectionContent>
              <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: "Type", value: visit.propertyInfo?.type || "—" },
                  {
                    label: "Config",
                    value: visit.propertyInfo?.bhk ? `${visit.propertyInfo.bhk} BHK` : "—",
                  },
                  {
                    label: "Area",
                    value: visit.propertyInfo?.area ? `${visit.propertyInfo.area} sqft` : "—",
                  },
                  { label: "Timeline", value: visit.timeline || "—" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-black/8 bg-[#f7f7f7] p-4"
                  >
                    <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-[#616161]">
                      {item.label}
                    </p>
                    <p className="text-sm font-semibold text-[#101010]">{item.value}</p>
                  </div>
                ))}
              </div>
              {visit.propertyInfo?.location && (
                <div className="flex items-center gap-2 border-t border-black/8 pt-4 text-sm text-[#616161]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#616161]" />
                  <span>{visit.propertyInfo.location}</span>
                </div>
              )}
            </SectionContent>
          </Section>

          {/* Scope of Work */}
          <Section>
            <SectionHeader
              title="Scope of Work"
              actions={<Badge tone="neutral">{visit.measurements?.length || 0} areas</Badge>}
            />
            {!visit.measurements || visit.measurements.length === 0 ? (
              <SectionContent>
                <p className="py-8 text-center text-sm text-[#616161]">No areas recorded.</p>
              </SectionContent>
            ) : (
              <div className="divide-y divide-black/8">
                {visit.measurements.map((m, i: number) => (
                  <div key={i} className="px-6 py-4 transition-colors hover:bg-[#fafafa]">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#101010] text-xs font-semibold text-white">
                          {String(i + 1).padStart(2, "0")}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#101010]">{m.room}</p>
                          <p className="mt-0.5 text-xs uppercase tracking-wider text-[#616161]">
                            {m.category}
                            {m.sqft ? ` · ${m.sqft} sqft` : ""}
                          </p>
                        </div>
                      </div>
                      {m.dimFtIn && (
                        <Badge tone="neutral" className="font-mono">
                          {m.dimFtIn}
                        </Badge>
                      )}
                    </div>
                    {m.requirements?.options && m.requirements.options.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {m.requirements.options.map((opt: string) => (
                          <div
                            key={opt}
                            className="flex items-center gap-1.5 rounded-lg border border-black/8 bg-[#f7f7f7] px-2.5 py-1 text-xs font-medium text-[#303030]"
                          >
                            <CheckCircle className="h-3.5 w-3.5 text-[#136835]" />
                            {opt}
                          </div>
                        ))}
                      </div>
                    )}
                    {m.requirements?.notes && (
                      <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs italic leading-relaxed text-[#101010]">
                        &quot;{m.requirements.notes}&quot;
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Section>
        </div>

        {/* Sidebar */}
        <aside className="sticky top-8 space-y-6 lg:col-span-4">
          {/* Design Preferences */}
          <Section>
            <SectionHeader icon={<Palette className="h-4 w-4" />} title="Design Preferences" />
            <SectionContent className="space-y-4">
              {visit.preferences?.style && (
                <div>
                  <p className="mb-1 text-[11px] font-medium uppercase tracking-wider text-[#616161]">
                    Style
                  </p>
                  <p className="text-base font-semibold capitalize italic text-[#101010]">
                    &quot;{visit.preferences.style}&quot;
                  </p>
                </div>
              )}
              {visit.notes && (
                <div>
                  <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-[#616161]">
                    Notes
                  </p>
                  <p className="rounded-lg border border-black/8 bg-[#f7f7f7] p-3 text-sm leading-relaxed text-[#303030]">
                    {visit.notes}
                  </p>
                </div>
              )}
              {!visit.preferences?.style && !visit.notes && (
                <p className="text-sm italic text-[#616161]">No preferences recorded.</p>
              )}
            </SectionContent>
          </Section>

          {/* Media & Uploads */}
          <DocumentSection
            documents={visit.documents || []}
            onUpdate={updateSiteVisitDocs}
            title="Files"
            isUpdating={isUpdating}
          />

          {/* Audit */}
          <Section>
            <SectionHeader icon={<FileText className="h-4 w-4" />} title="Audit" />
            <SectionContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-[#616161]">
                  Created
                </span>
                <span className="text-sm font-semibold text-[#101010]">
                  {new Date(visit.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-black/8 pt-3">
                <span className="text-xs font-medium uppercase tracking-wider text-[#616161]">
                  Last Modified
                </span>
                <span className="text-sm font-semibold text-[#101010]">
                  {new Date(visit.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </SectionContent>
          </Section>
        </aside>
      </div>
    </PageLayout>
  );
}
