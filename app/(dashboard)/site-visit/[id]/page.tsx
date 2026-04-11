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
  Edit,
  Layout,
  FileText,
  Image as ImageIcon,
  Palette,
  Quote,
} from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { DocumentSection } from "@/components/documents/document-section";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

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
      <div className="flex items-center justify-center p-20 min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );

  if (!visit)
    return (
      <PageContainer>
        <div className="p-20 text-center border-2 border-dashed rounded-[32px] bg-slate-50/50">
          <h2 className="text-xl font-bold text-slate-400">Site Survey not found</h2>
          <Button variant="link" onClick={() => router.back()} className="mt-4">
            Go Back
          </Button>
        </div>
      </PageContainer>
    );

  const headerActions = (
    <div className="flex gap-3">
      <Button
        variant="ghost"
        className="rounded-full px-6 text-slate-500 hover:text-zinc-900"
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-4 w-4 mr-2" /> Back
      </Button>
      <Button
        variant="outline"
        className="rounded-full border-slate-200 text-zinc-600 hover:bg-slate-50 transition-all px-6"
        asChild
      >
        <Link href={`/site-visit/new?id=${visit.id}`}>
          <Edit className="h-4 w-4 mr-2" /> Edit Survey
        </Link>
      </Button>
      {!visit.projectId && (
        <Button
          className="rounded-full bg-zinc-900 text-white font-bold px-8 hover:bg-zinc-800 shadow-lg shadow-zinc-200"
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
    <PageContainer>
      <PageHeader
        title="Site Survey Summary"
        description="Consolidated field data and design scope for technical baseline."
        actions={headerActions}
      >
        <div className="flex items-center gap-6 mt-4">
          <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 text-[10px] font-bold uppercase tracking-widest text-slate-400 rounded-full border border-slate-100">
            <Calendar className="w-3.5 h-3.5 opacity-70" />
            <span>Recorded on {new Date(visit.createdAt).toLocaleDateString()}</span>
          </div>
          {visit.leadId && (
            <div className="flex items-center gap-2 px-3 py-1 bg-zinc-900/5 text-[10px] font-bold uppercase tracking-widest text-zinc-600 rounded-full border border-zinc-100">
              <Target className="w-3.5 h-3.5 opacity-70" />
              <span className="font-mono">SY-{visit.leadId.slice(-6).toUpperCase()}</span>
            </div>
          )}
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Content Area */}
        <div className="lg:col-span-8 space-y-8">
          {/* Property Summary Section */}
          <Card className="rounded-[32px] border-slate-100 shadow-sm overflow-hidden bg-white">
            <CardHeader className="bg-slate-50/50 py-4 px-8 border-b border-slate-100">
              <CardTitle className="text-zinc-400 text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2">
                <Home className="w-4 h-4 text-zinc-300" />
                01. Property Intelligence
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-x divide-slate-100 p-0">
              <div className="p-8">
                <Label className="text-[10px] uppercase text-slate-400 font-bold tracking-widest block mb-2">
                  Structure
                </Label>
                <p className="font-bold text-zinc-900 capitalize text-xl tracking-tight">
                  {visit.propertyInfo.type}
                </p>
              </div>
              <div className="p-8">
                <Label className="text-[10px] uppercase text-slate-400 font-bold tracking-widest block mb-2">
                  Config
                </Label>
                <p className="font-bold text-zinc-900 text-xl tracking-tight">
                  {visit.propertyInfo.bhk} BHK
                </p>
              </div>
              <div className="p-8">
                <Label className="text-[10px] uppercase text-slate-400 font-bold tracking-widest block mb-2">
                  Footprint
                </Label>
                <p className="font-bold text-zinc-900 text-xl tracking-tight font-mono">
                  {visit.propertyInfo.area} SQFT
                </p>
              </div>
              <div className="p-8">
                <Label className="text-[10px] uppercase text-slate-400 font-bold tracking-widest block mb-2">
                  Timeline
                </Label>
                <p className="font-bold text-zinc-900 text-xl tracking-tight flex items-center gap-2">
                  <Clock className="w-5 h-5 text-slate-200" /> {visit.timeline}
                </p>
              </div>
            </CardContent>
            <div className="p-6 bg-slate-50/30 border-t border-slate-100 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white border border-slate-100 flex items-center justify-center">
                <MapPin className="w-4 h-4 text-slate-400" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-widest">
                  Site Location
                </span>
                <span className="text-sm font-bold text-zinc-600">
                  {visit.propertyInfo.location}
                </span>
              </div>
            </div>
          </Card>

          {/* Scope of Work Section */}
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-4 px-2">
              <div className="flex items-center gap-3">
                <div className="w-2 h-8 bg-zinc-900 rounded-full"></div>
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
                    Detailed Scope of Work
                  </h3>
                  <p className="text-xs text-slate-400 font-medium tracking-wide">
                    ITEMIZED REQUIREMENTS PER AREA
                  </p>
                </div>
              </div>
              <Badge
                variant="outline"
                className="rounded-full border-slate-200 text-slate-400 font-bold px-4 py-1"
              >
                {visit.measurements?.length || 0} AREAS
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {visit.measurements?.map((m, i: number) => (
                <Card
                  key={i}
                  className="rounded-[24px] border-slate-100 shadow-sm overflow-hidden bg-white hover:shadow-md transition-all duration-300"
                >
                  <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 p-6 bg-slate-50/30">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 shadow-sm flex items-center justify-center font-bold text-zinc-900 text-sm">
                        {String(i + 1).padStart(2, "0")}
                      </div>
                      <div>
                        <div className="font-bold text-zinc-900 uppercase text-xs tracking-widest">
                          {m.room}
                        </div>
                        <div className="text-[9px] font-black tracking-[0.2em] text-slate-400 uppercase mt-0.5">
                          {m.category} • {m.sqft || 0} SQFT
                        </div>
                      </div>
                    </div>
                    {m.dimFtIn && (
                      <div className="px-4 py-1.5 bg-zinc-900 text-white text-[10px] font-mono font-bold rounded-lg shadow-lg shadow-zinc-200">
                        {m.dimFtIn}
                      </div>
                    )}
                  </CardHeader>
                  <CardContent className="p-8 space-y-6">
                    <div className="flex flex-wrap gap-2.5">
                      {m.requirements?.options?.map((opt: string) => (
                        <div
                          key={opt}
                          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-100 rounded-xl text-zinc-600 text-[10px] font-bold uppercase tracking-tight shadow-sm hover:border-zinc-200 transition-colors"
                        >
                          <CheckCircle className="w-3.5 h-3.5 text-zinc-900" />
                          {opt}
                        </div>
                      ))}
                      {(!m.requirements?.options || m.requirements.options.length === 0) && (
                        <span className="text-[10px] font-bold uppercase text-slate-300 italic">
                          No specific options mapped
                        </span>
                      )}
                    </div>
                    {m.requirements?.notes && (
                      <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 relative group/note overflow-hidden">
                        <div className="absolute top-0 right-0 p-3 bg-white/50 border-bl rounded-bl-xl text-[8px] font-black uppercase text-slate-300 tracking-[0.2em]">
                          Technical Note
                        </div>
                        <p className="text-sm text-zinc-600 leading-relaxed font-medium whitespace-pre-line relative z-10">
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

        {/* Sidebar / Secondary Content Area */}
        <aside className="lg:col-span-4 space-y-8 sticky top-8">
          {/* Field Data Card */}
          <Card className="rounded-[32px] border-slate-100 shadow-sm overflow-hidden bg-white">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                <Palette className="w-4 h-4 text-indigo-500" />
                02. Design Baseline
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-8">
              <div>
                <Label className="text-[10px] uppercase text-slate-400 font-black tracking-widest block mb-4">
                  Aesthetic Mood
                </Label>
                <div className="relative">
                  <Quote className="absolute -top-4 -left-4 h-12 w-12 text-slate-50" />
                  <div className="relative text-2xl font-black italic tracking-tighter leading-tight text-zinc-900 uppercase">
                    &quot;{visit.preferences.style}&quot;
                  </div>
                </div>
              </div>

              {visit.notes && (
                <div>
                  <Label className="text-[10px] uppercase text-slate-400 font-black tracking-widest block mb-3">
                    Internal Narrative
                  </Label>
                  <p className="text-zinc-600 leading-relaxed text-xs font-medium italic p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    {visit.notes}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Documents Section - Now in Sidebar on Desktop */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-2 px-2">
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
                <ImageIcon className="w-4 h-4 text-slate-400" />
              </div>
              <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-900">
                Media & Field Uploads
              </h3>
            </div>
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm p-4 overflow-hidden">
              <DocumentSection
                documents={visit.documents || []}
                onUpdate={updateSiteVisitDocs}
                title="Files"
                isUpdating={isUpdating}
                className="scale-95 origin-top"
              />
            </div>
          </div>

          <Card className="rounded-[32px] border-slate-100 shadow-sm bg-slate-50/50 p-8 border-dashed">
            <div className="flex items-center gap-3 text-slate-400">
              <FileText className="w-5 h-5 opacity-50" />
              <span className="text-[10px] font-bold uppercase tracking-widest">Audit Trails</span>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-[10px] font-medium uppercase text-slate-400">
                <span>Created By</span>
                <span>System Admin</span>
              </div>
              <div className="flex justify-between text-[10px] font-medium uppercase text-slate-400">
                <span>Last Modified</span>
                <span>{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </Card>
        </aside>
      </div>
    </PageContainer>
  );
}
