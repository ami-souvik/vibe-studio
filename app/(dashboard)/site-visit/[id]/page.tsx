"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { SiteVisitDraft } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/core";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Home, MapPin, Ruler, CheckCircle, Clock, DollarSign, PlusCircle } from "lucide-react";
import Link from "next/link";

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

    return (
        <div className="space-y-8 max-w-5xl mx-auto pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={() => router.back()}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Site Visit Summary</h1>
                        <p className="text-slate-500">Created on {new Date(visit.createdAt).toLocaleDateString()}</p>
                    </div>
                </div>
                {!visit.projectId && (
                    <Button size="lg" className="shadow-lg" asChild>
                        <Link href={`/projects/new?fromSiteVisit=${visit.id}`}>
                            <PlusCircle className="mr-2 h-5 w-5" />
                            Convert to Project
                        </Link>
                    </Button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Home className="w-5 h-5 text-primary" /> Property Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        <div>
                            <Label className="text-xs uppercase text-slate-400 font-bold">Type</Label>
                            <p className="font-semibold text-slate-700 capitalize">{visit.propertyInfo.type}</p>
                        </div>
                        <div>
                            <Label className="text-xs uppercase text-slate-400 font-bold">BHK</Label>
                            <p className="font-semibold text-slate-700">{visit.propertyInfo.bhk}</p>
                        </div>
                        <div>
                            <Label className="text-xs uppercase text-slate-400 font-bold">Area</Label>
                            <p className="font-semibold text-slate-700">{visit.propertyInfo.area} sq.ft</p>
                        </div>
                        <div className="col-span-2 lg:col-span-1">
                            <Label className="text-xs uppercase text-slate-400 font-bold">Location</Label>
                            <p className="font-semibold text-slate-700 break-words flex items-center gap-1">
                                <MapPin className="w-3 h-3" /> {visit.propertyInfo.location}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                            <DollarSign className="w-5 h-5 text-primary" /> Budget & Timeline
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label className="text-xs uppercase text-slate-400 font-bold">Budget Range</Label>
                            <p className="text-xl font-bold text-slate-800">
                                ${visit.budget.min.toLocaleString()} - ${visit.budget.max.toLocaleString()}
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-slate-400" />
                            <p className="text-sm font-medium text-slate-600">Expected: {visit.timeline}</p>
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

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
    return <span className={className}>{children}</span>;
}
