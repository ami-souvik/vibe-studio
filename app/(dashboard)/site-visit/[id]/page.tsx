"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SiteVisitDraft } from "@/types";
import { Button, PageLayout } from "shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/core";
import { Label } from "@/components/ui/label";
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
  Image as ImageIcon,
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
      <div className="p-20 text-center border-2 border-dashed rounded-[32px] bg-slate-50 m-6">
        <h2 className="text-xl font-bold text-slate-400">Site visit not found</h2>
        <Button variant="link" onClick={() => router.back()} className="mt-4">
          Go Back
        </Button>
      </div>
    );

  return (
    <PageLayout
      title={visit.propertyInfo?.location || "Site Visit"}
      description={`Recorded on ${new Date(visit.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`}
      actions={
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="size-4" /> Back
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href={`/site-visit/new?id=${visit.id}`}>
              <Edit className="size-4" /> Edit
            </Link>
          </Button>
          {!visit.projectId && (
            <Button size="sm" asChild>
              <Link href={`/projects/new?fromSiteVisit=${visit.id}`}>
                <PlusCircle className="size-4" />
                Convert to Project
              </Link>
            </Button>
          )}
        </div>
      }
    >
      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-3 pb-6">
        <div className="flex items-center gap-1.5 text-slate-500 text-sm">
          <Calendar className="size-4 text-slate-400" />
          <span>
            {new Date(visit.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
        {visit.timeline && (
          <div className="flex items-center gap-1.5 text-slate-500 text-sm">
            <Clock className="size-4 text-slate-400" />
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
          <Card>
            <CardHeader className="pb-0">
              <CardTitle className="text-xs font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Home className="w-4 h-4" />
                Property Details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                <div className="bg-slate-50 rounded-xl p-4">
                  <Label className="text-[10px] uppercase text-slate-400 font-semibold tracking-widest block mb-1">
                    Type
                  </Label>
                  <p className="font-bold text-zinc-800 capitalize">
                    {visit.propertyInfo?.type || "—"}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-xl p-4">
                  <Label className="text-[10px] uppercase text-slate-400 font-semibold tracking-widest block mb-1">
                    Config
                  </Label>
                  <p className="font-bold text-zinc-800">
                    {visit.propertyInfo?.bhk ? `${visit.propertyInfo.bhk} BHK` : "—"}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-xl p-4">
                  <Label className="text-[10px] uppercase text-slate-400 font-semibold tracking-widest block mb-1">
                    Area
                  </Label>
                  <p className="font-bold text-zinc-800 font-mono">
                    {visit.propertyInfo?.area ? `${visit.propertyInfo.area} sqft` : "—"}
                  </p>
                </div>
                <div className="bg-slate-50 rounded-xl p-4">
                  <Label className="text-[10px] uppercase text-slate-400 font-semibold tracking-widest block mb-1">
                    Timeline
                  </Label>
                  <p className="font-bold text-zinc-800">{visit.timeline || "—"}</p>
                </div>
              </div>
              {visit.propertyInfo?.location && (
                <div className="flex items-center gap-2 text-sm text-slate-500 pt-2 border-t border-slate-100">
                  <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>{visit.propertyInfo.location}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Scope of Work */}
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-semibold text-zinc-700">Scope of Work</h3>
              <span className="text-xs text-slate-400 font-medium">
                {visit.measurements?.length || 0} areas
              </span>
            </div>

            {visit.measurements?.map((m, i: number) => (
              <Card key={i}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-zinc-900 text-white flex items-center justify-center text-xs font-bold">
                        {String(i + 1).padStart(2, "0")}
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-800 text-sm">{m.room}</p>
                        <p className="text-[11px] text-slate-400 font-medium uppercase tracking-wide">
                          {m.category}
                          {m.sqft ? ` · ${m.sqft} sqft` : ""}
                        </p>
                      </div>
                    </div>
                    {m.dimFtIn && (
                      <span className="text-xs font-mono font-semibold bg-slate-100 text-slate-600 px-3 py-1 rounded-lg">
                        {m.dimFtIn}
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-0 space-y-3">
                  {m.requirements?.options && m.requirements.options.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {m.requirements.options.map((opt: string) => (
                        <div
                          key={opt}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-medium text-slate-600"
                        >
                          <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                          {opt}
                        </div>
                      ))}
                    </div>
                  )}
                  {m.requirements?.notes && (
                    <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-800 leading-relaxed italic">
                      &quot;{m.requirements.notes}&quot;
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}

            {(!visit.measurements || visit.measurements.length === 0) && (
              <p className="text-sm text-slate-400 text-center py-10 border-2 border-dashed rounded-2xl">
                No areas recorded.
              </p>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-6 sticky top-8">
          {/* Design Preferences */}
          <Card>
            <CardHeader className="pb-0">
              <CardTitle className="text-xs font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Palette className="w-4 h-4" />
                Design Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {visit.preferences?.style && (
                <div>
                  <Label className="text-[10px] uppercase text-slate-400 font-semibold tracking-widest block mb-1">
                    Style
                  </Label>
                  <p className="font-bold text-zinc-800 text-lg capitalize italic">
                    &quot;{visit.preferences.style}&quot;
                  </p>
                </div>
              )}
              {visit.notes && (
                <div>
                  <Label className="text-[10px] uppercase text-slate-400 font-semibold tracking-widest block mb-1">
                    Notes
                  </Label>
                  <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3 border border-slate-100">
                    {visit.notes}
                  </p>
                </div>
              )}
              {!visit.preferences?.style && !visit.notes && (
                <p className="text-sm text-slate-400 italic">No preferences recorded.</p>
              )}
            </CardContent>
          </Card>

          {/* Documents */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <ImageIcon className="w-4 h-4 text-slate-400" />
              <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                Media & Uploads
              </h3>
            </div>
            <DocumentSection
              documents={visit.documents || []}
              onUpdate={updateSiteVisitDocs}
              title="Files"
              isUpdating={isUpdating}
            />
          </div>

          {/* Audit */}
          <Card>
            <CardHeader className="pb-0">
              <CardTitle className="text-xs font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Audit
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-2">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Created</span>
                <span className="font-medium text-zinc-700">
                  {new Date(visit.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Last Modified</span>
                <span className="font-medium text-zinc-700">
                  {new Date(visit.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </PageLayout>
  );
}
