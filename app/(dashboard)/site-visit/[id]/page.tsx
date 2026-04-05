"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SiteVisitDraft } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/core";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Home,
  MapPin,
  CheckCircle,
  Clock,
  PlusCircle,
  Calendar,
  Target,
} from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/dashboard/page-header";
import { DocumentSection } from "@/components/documents/document-section";
import { toast } from "sonner";
import { Edit } from "lucide-react";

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
      });
  }, [id]);

  if (loading)
    return (
      <div className="flex items-center justify-center p-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );

  if (!visit)
    return (
      <div className="p-8 text-center border rounded-xl bg-slate-50">
        <h2 className="text-xl font-bold">Site Visit not found.</h2>
        <Button variant="link" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );

  const headerActions = (
    <div className="flex gap-3">
      <Button
        variant="outline"
        className="rounded-none border-2 border-slate-900 font-bold uppercase px-6"
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-4 w-4 mr-2" /> Back
      </Button>
      <Button
        variant="outline"
        className="rounded-none border-2 border-slate-900 font-bold uppercase px-6 hover:bg-slate-50 transition-all"
        asChild
      >
        <Link href={`/site-visit/new?id=${visit.id}`}>
          <Edit className="h-4 w-4 mr-2" /> Edit Survey
        </Link>
      </Button>
      {!visit.projectId && (
        <Button
          className="rounded-none bg-slate-900 text-white font-bold uppercase px-8 hover:bg-slate-800"
          asChild
        >
          <Link href={`/projects/new?fromSiteVisit=${visit.id}`}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Convert to Project
          </Link>
        </Button>
      )}
    </div>
  );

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
      toast.error("Failed to update site visit documents");
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-10 max-w-5xl mx-auto pb-32">
      <PageHeader
        title="Site Survey Summary"
        description="Consolidated field data and design scope for technical baseline."
        actions={headerActions}
      >
        <div className="flex items-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 border-t-2 border-slate-900/5 pt-6 mt-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 opacity-50" />
            <span>Recorded on {new Date(visit.createdAt).toLocaleDateString()}</span>
          </div>
          {visit.leadId && (
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 opacity-50" />
              <span className="font-mono">
                Reference ID: SY-{visit.leadId.slice(-6).toUpperCase()}
              </span>
            </div>
          )}
        </div>
      </PageHeader>

      {/* Property Intelligence */}
      <Card className="rounded-none border-2 border-slate-900 shadow-none overflow-hidden">
        <CardHeader className="bg-slate-900 py-3 px-6">
          <CardTitle className="text-white text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
            <Home className="w-4 h-4 opacity-50" />
            01. Basic Property Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 lg:grid-cols-5 divide-x-2 divide-slate-100 p-0 border-t-2 border-slate-900">
          <div className="p-8">
            <Label className="text-[10px] uppercase text-slate-400 font-black tracking-widest block mb-2">
              Structure Type
            </Label>
            <p className="font-black text-slate-900 capitalize text-xl tracking-tight">
              {visit.propertyInfo.type}
            </p>
          </div>
          <div className="p-8">
            <Label className="text-[10px] uppercase text-slate-400 font-black tracking-widest block mb-2">
              Configuration
            </Label>
            <p className="font-black text-slate-900 text-xl tracking-tight">
              {visit.propertyInfo.bhk} BHK
            </p>
          </div>
          <div className="p-8">
            <Label className="text-[10px] uppercase text-slate-400 font-black tracking-widest block mb-2">
              Footprint
            </Label>
            <p className="font-black text-slate-900 text-xl tracking-tight font-mono">
              {visit.propertyInfo.area} SQFT
            </p>
          </div>
          <div className="p-8">
            <Label className="text-[10px] uppercase text-slate-400 font-black tracking-widest block mb-2">
              Target Timeline
            </Label>
            <p className="font-black text-slate-900 text-xl tracking-tight flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-300" /> {visit.timeline}
            </p>
          </div>
          <div className="p-8">
            <Label className="text-[10px] uppercase text-slate-400 font-black tracking-widest block mb-2">
              Geographic Context
            </Label>
            <p className="font-bold text-slate-900 flex items-center gap-2 mt-1">
              <MapPin className="w-4 h-4 text-slate-400" /> {visit.propertyInfo.location}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Measurements */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex items-center gap-4 mb-2">
            <div className="h-[2px] w-10 bg-slate-900"></div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-900">
              02. Field Measurements
            </h3>
          </div>
          <Card className="rounded-none border-2 border-slate-900 shadow-none">
            <CardContent className="p-0">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b-2 border-slate-900">
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900">
                      Measured Area
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900 text-right">
                      Data
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visit.measurements.map((m, i) => (
                    <tr key={i} className="group hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-black text-slate-900 uppercase text-xs tracking-tight">
                          {m.room}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {m.category !== "Other" && (
                          <div className="flex flex-col items-end">
                            <Badge
                              variant="outline"
                              className="rounded-none border-slate-900 font-mono text-[11px] font-bold h-6 mb-1"
                            >
                              {m.dimensions}
                            </Badge>
                            {m.dimFtIn && (
                              <span className="text-[10px] font-bold text-slate-500 italic mb-1">
                                {m.dimFtIn}
                              </span>
                            )}
                            {m.sqft && (
                              <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest">
                                {m.sqft} SQFT
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* Preferences Overlay */}
          <div className="p-8 border-2 border-slate-900 bg-slate-50 space-y-4">
            <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
              Design Aesthetic Baseline
            </Label>
            <p className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-tight italic">
              &quot;{visit.preferences.style}&quot;
            </p>
          </div>
        </div>

        {/* Requirements */}
        <div className="lg:col-span-7 space-y-6">
          <div className="flex items-center gap-4 mb-2">
            <div className="h-[2px] w-10 bg-slate-900"></div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-900">
              03. Detailed Scope of Work
            </h3>
          </div>
          <div className="space-y-6">
            {visit.measurements?.map((m, i: number) => (
              <Card
                key={i}
                className="rounded-none border-2 border-slate-900 shadow-none overflow-hidden"
              >
                <CardHeader className="flex flex-row items-center justify-between border-b-2 border-slate-900/10 p-4 bg-white">
                  <div className="font-black text-slate-900 uppercase text-sm tracking-tight">
                    {m.room}
                  </div>
                  <div className="px-2 py-1 bg-slate-100 text-[9px] font-black uppercase tracking-widest text-slate-500 border border-slate-200">
                    {m.category}
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-6">
                  <div className="flex flex-wrap gap-2">
                    {m.requirements?.options?.map((opt: string) => (
                      <RequirementTag key={opt} label={opt} />
                    ))}
                    {(!m.requirements?.options || m.requirements.options.length === 0) && (
                      <span className="text-[10px] font-bold uppercase text-slate-300 italic">
                        No specific options mapped
                      </span>
                    )}
                  </div>
                  {m.requirements?.notes && (
                    <div className="relative p-4 bg-slate-50 border-l-[4px] border-slate-900">
                      <div className="absolute top-2 right-4 text-[8px] font-black uppercase text-slate-300 tracking-[0.3em]">
                        Technical Note
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed font-medium whitespace-pre-line">
                        &quot;{m.requirements.notes}&quot;
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {visit.notes && (
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-[2px] w-10 bg-slate-900"></div>
            <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-900">
              Internal Narrative
            </h3>
          </div>
          <Card className="rounded-none border-2 border-slate-900 shadow-none">
            <CardContent className="p-8">
              <p className="text-slate-600 leading-relaxed whitespace-pre-wrap text-sm font-medium">
                {visit.notes}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Documents Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-4 mb-2">
          <div className="h-[2px] w-10 bg-slate-900"></div>
          <h3 className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-900">
            04. Site Survey Media & Docs
          </h3>
        </div>
        <DocumentSection
          documents={visit.documents || []}
          onUpdate={updateSiteVisitDocs}
          title="Field Uploads"
          isUpdating={isUpdating}
        />
      </div>
    </div>
  );
}

function RequirementTag({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 bg-white border-2 border-slate-900 text-slate-900 text-[10px] font-black uppercase tracking-tighter">
      <CheckCircle className="w-3 h-3" />
      {label}
    </div>
  );
}
