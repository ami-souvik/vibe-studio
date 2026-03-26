"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SiteVisitDraft } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/core";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Home, MapPin, Ruler, CheckCircle, Clock, PlusCircle, Calendar, Target } from "lucide-react";
import Link from "next/link";

import { PageHeader } from "@/components/dashboard/page-header";

export default function SiteVisitDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [visit, setVisit] = useState<SiteVisitDraft | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`/api/site-visit/${id}`)
            .then(res => res.json())
            .then(data => {
                setVisit(data);
                setLoading(false);
            });
    }, [id]);

    if (loading) return (
        <div className="flex items-center justify-center p-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
    );

    if (!visit) return (
        <div className="p-8 text-center border rounded-xl bg-slate-50">
            <h2 className="text-xl font-bold">Site Visit not found.</h2>
            <Button variant="link" onClick={() => router.back()}>Go Back</Button>
        </div>
    );

    const headerActions = (
        <div className="flex gap-3">
            <Button variant="outline" className="rounded-none border-2 border-slate-900 font-bold uppercase px-6" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" /> Back
            </Button>
            {!visit.projectId && (
                <Button className="rounded-none bg-slate-900 text-white font-bold uppercase px-8 hover:bg-slate-800" asChild>
                    <Link href={`/projects/new?fromSiteVisit=${visit.id}`}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Convert to Project
                    </Link>
                </Button>
            )}
        </div>
    );

    return (
        <div className="space-y-8 max-w-5xl mx-auto pb-20">
            <PageHeader
                title="Site Survey Summary"
                description="Property audit completed for lead conversion and design baseline."
                actions={headerActions}
            >
                <div className="flex items-center gap-6 text-sm text-slate-500 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span className="font-medium">Created on {new Date(visit.createdAt).toLocaleDateString()}</span>
                    </div>
                    {visit.leadId && (
                        <div className="flex items-center gap-2">
                            <Target className="w-4 h-4" />
                            <span className="font-medium font-mono text-[10px]">LEAD# {visit.leadId.slice(-8).toUpperCase()}</span>
                        </div>
                    )}
                </div>
            </PageHeader>



            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-3">
                    <CardHeader>
                        <CardTitle className="text-xl font-bold font-serif flex items-center gap-3">
                            <Home className="w-5 h-5 text-slate-400" /> Property Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 md:grid-cols-5 gap-8 py-6">
                        <div>
                            <Label className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Type</Label>
                            <p className="font-bold text-slate-900 capitalize font-serif text-lg">{visit.propertyInfo.type}</p>
                        </div>
                        <div>
                            <Label className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">BHK</Label>
                            <p className="font-bold text-slate-900 font-serif text-lg">{visit.propertyInfo.bhk}</p>
                        </div>
                        <div>
                            <Label className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Area</Label>
                            <p className="font-bold text-slate-900 font-serif text-lg">{visit.propertyInfo.area} sq.ft</p>
                        </div>
                        <div className="md:col-span-1">
                            <Label className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Timeline</Label>
                            <p className="font-bold text-slate-900 font-serif text-lg flex items-center gap-2"><Clock className="w-4 h-4 text-slate-300" /> {visit.timeline}</p>
                        </div>
                        <div className="col-span-2 md:col-span-1 border-l pl-8 border-slate-100">
                            <Label className="text-[10px] uppercase text-slate-400 font-bold tracking-widest">Location</Label>
                            <p className="font-bold text-slate-900 flex items-center gap-2 mt-1">
                                <MapPin className="w-4 h-4 text-slate-400" /> {visit.propertyInfo.location}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Ruler className="w-5 h-5 text-primary" /> Room Measurements
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="divide-y">
                            {visit.measurements.map((m, i) => (
                                <div key={i} className="py-3 flex justify-between items-center group">
                                    <span className="font-medium text-slate-700 group-hover:text-primary transition-colors">{m.room}</span>
                                    <Badge variant="outline" className="font-mono">{m.dimensions}</Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <CheckCircle className="w-5 h-5 text-primary" /> Requirements Breakdown
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {visit.requirements.map((req, i) => (
                            <div key={i} className="p-4 rounded-xl border bg-slate-50/30 space-y-3">
                                <div className="font-bold text-slate-800 border-b pb-2">{req.room}</div>
                                <div className="grid grid-cols-2 gap-2">
                                    <RequirementTag active={req.wardrobe} label="Wardrobe" />
                                    <RequirementTag active={req.kitchen} label="Kitchen" />
                                    <RequirementTag active={req.ceiling} label="Ceiling" />
                                    <RequirementTag active={req.lighting} label="Lighting" />
                                </div>
                                {req.notes && <p className="text-xs text-slate-500 italic mt-2">"{req.notes}"</p>}
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>

            {visit.notes && (
                <Card>
                    <CardHeader><CardTitle className="text-lg">Additional Notes</CardTitle></CardHeader>
                    <CardContent><p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{visit.notes}</p></CardContent>
                </Card>
            )}
        </div>
    );
}


function RequirementTag({ active, label }: { active: boolean; label: string }) {
    return (
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border ${active ? "bg-green-50 text-green-700 border-green-100" : "bg-slate-100 text-slate-400 border-slate-200 opacity-60"
            }`}>
            <CheckCircle className={`w-3 h-3 ${active ? "text-green-600" : "text-slate-300"}`} />
            {label}
        </div>
    );
}
