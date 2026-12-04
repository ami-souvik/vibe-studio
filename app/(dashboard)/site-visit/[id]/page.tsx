"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SiteVisitDraft } from "@/types";
import { Button, PageLayout } from "@polaris-frame/ui";
import { Section, SectionHeader, SectionContent } from "@/components/ui/core";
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
import Link from "next/link";

import { DetailPageSkeleton } from "@/components/ui/skeleton";
import { DocumentSection } from "@/components/documents/document-section";
import { StatusBadge } from "@/components/dashboard/status-badge";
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
      <div className="flex-1 flex items-center justify-center bg-black">
        <p className="text-[#9498B8] font-bold uppercase tracking-widest text-sm">
          Site visit not found.
        </p>
      </div>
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
        <div className="flex items-center gap-1.5 text-[#9498B8] text-sm">
          <Calendar className="size-4 text-[#5C6080]" />
          <span>
            {new Date(visit.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
        {visit.timeline && (
          <div className="flex items-center gap-1.5 text-[#9498B8] text-sm">
            <Clock className="size-4 text-[#5C6080]" />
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-6">
          {/* Property Summary */}
          <Section>
            <SectionHeader icon={<Home className="size-4" />} title="Property Details" />
            <SectionContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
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
                  <div key={item.label} className="bg-[#1A1D2B] border border-[#2A2D3E] p-4">
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] mb-1.5">
                      {item.label}
                    </p>
                    <p className="font-bold text-[#F0F2FA] text-sm">{item.value}</p>
                  </div>
                ))}
              </div>
              {visit.propertyInfo?.location && (
                <div className="flex items-center gap-2 text-sm text-[#9498B8] pt-4 border-t border-[#2A2D3E]">
                  <MapPin className="w-4 h-4 text-[#5C6080] shrink-0" />
                  <span>{visit.propertyInfo.location}</span>
                </div>
              )}
            </SectionContent>
          </Section>

          {/* Scope of Work */}
          <Section>
            <SectionHeader
              title="Scope of Work"
              actions={
                <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080]">
                  {visit.measurements?.length || 0} areas
                </span>
              }
            />
            {!visit.measurements || visit.measurements.length === 0 ? (
              <SectionContent>
                <p className="text-sm text-[#5C6080] text-center py-8">No areas recorded.</p>
              </SectionContent>
            ) : (
              <div className="divide-y divide-[#2A2D3E]">
                {visit.measurements.map((m, i: number) => (
                  <div key={i} className="px-6 py-4 hover:bg-[#212436]/30 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 bg-[#F05722] flex items-center justify-center text-white text-[10px] font-black shrink-0">
                          {String(i + 1).padStart(2, "0")}
                        </div>
                        <div>
                          <p className="font-bold text-[#F0F2FA] text-sm">{m.room}</p>
                          <p className="text-[9px] font-black uppercase tracking-[0.15em] text-[#5C6080] mt-0.5">
                            {m.category}
                            {m.sqft ? ` · ${m.sqft} sqft` : ""}
                          </p>
                        </div>
                      </div>
                      {m.dimFtIn && (
                        <span className="text-xs font-mono font-bold bg-[#1A1D2B] border border-[#2A2D3E] text-[#9498B8] px-3 py-1">
                          {m.dimFtIn}
                        </span>
                      )}
                    </div>
                    {m.requirements?.options && m.requirements.options.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {m.requirements.options.map((opt: string) => (
                          <div
                            key={opt}
                            className="flex items-center gap-1.5 px-2.5 py-1 bg-[#1A1D2B] border border-[#2A2D3E] text-[10px] font-bold text-[#9498B8] uppercase tracking-[0.1em]"
                          >
                            <CheckCircle className="w-3 h-3 text-[#4ADE80]" />
                            {opt}
                          </div>
                        ))}
                      </div>
                    )}
                    {m.requirements?.notes && (
                      <div className="mt-3 p-3 bg-[#2A1A12] border border-[#F05722]/20 text-xs text-[#F0F2FA] leading-relaxed italic">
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
        <aside className="lg:col-span-4 space-y-6 sticky top-8">
          {/* Design Preferences */}
          <Section>
            <SectionHeader icon={<Palette className="size-4" />} title="Design Preferences" />
            <SectionContent className="space-y-4">
              {visit.preferences?.style && (
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] mb-1.5">
                    Style
                  </p>
                  <p className="font-bold text-[#F0F2FA] text-lg capitalize italic">
                    &quot;{visit.preferences.style}&quot;
                  </p>
                </div>
              )}
              {visit.notes && (
                <div>
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] mb-1.5">
                    Notes
                  </p>
                  <p className="text-sm text-[#9498B8] leading-relaxed bg-[#1A1D2B] border border-[#2A2D3E] p-3">
                    {visit.notes}
                  </p>
                </div>
              )}
              {!visit.preferences?.style && !visit.notes && (
                <p className="text-sm text-[#5C6080] italic">No preferences recorded.</p>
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
            <SectionHeader icon={<FileText className="size-4" />} title="Audit" />
            <SectionContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5C6080]">
                  Created
                </span>
                <span className="text-sm font-bold text-[#F0F2FA]">
                  {new Date(visit.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-[#2A2D3E]">
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5C6080]">
                  Last Modified
                </span>
                <span className="text-sm font-bold text-[#F0F2FA]">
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
