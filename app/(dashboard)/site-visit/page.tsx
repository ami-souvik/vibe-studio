"use client";

import { useEffect, useState } from "react";
import { SiteVisitDraft } from "@/types";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Plus, ChevronRight, Calculator, FileText, Trash } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/core";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";

export default function SiteVisitsPage() {
    const [visits, setVisits] = useState<SiteVisitDraft[]>([]);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        fetch("/api/site-visit")
            .then(res => res.json())
            .then(data => {
                setVisits(data);
                setLoading(false);
            });
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to permanently delete this survey record?")) return;
        try {
            const res = await fetch(`/api/site-visit/${id}`, { method: "DELETE" });
            if (res.ok) {
                setVisits(visits.filter(v => v.id !== id));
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
        <div className="space-y-6">
            <PageHeader
                title="Property Surveys"
                description="Log and track on-field property measurements and requirements."
                actions={
                    <Button asChild className="rounded-none bg-slate-900 text-white font-bold uppercase px-8 hover:bg-slate-800">
                        <Link href="/leads">
                            <Plus className="w-4 h-4 mr-2" />
                            New Survey
                        </Link>
                    </Button>
                }
            />


            {loading ? (
                <div className="py-20 text-center animate-pulse text-slate-400 font-serif">Surveying archives...</div>
            ) : visits.length === 0 ? (
                <div className="py-20 text-center text-slate-400 border-2 border-dashed rounded-xl flex flex-col items-center gap-4">
                    <MapPin className="w-12 h-12 opacity-10" />
                    <p className="font-serif italic">No survey records found in the ledger.</p>
                </div>
            ) : (
                <>
                    {/* PC View: Table */}
                    <div className="hidden md:block border rounded-xl bg-card/50 shadow-sm overflow-hidden">
                        <Table>
                            <TableHeader className="bg-card border-b">
                                <TableRow>
                                    <TableHead className="font-bold py-4">Location</TableHead>
                                    <TableHead className="font-bold">Property</TableHead>
                                    <TableHead className="font-bold text-center">Reference</TableHead>
                                    <TableHead className="text-right pr-6 font-bold">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {visits.map(visit => (
                                    <TableRow
                                        key={visit.id}
                                        className="hover:bg-slate-50 transition-colors group cursor-pointer"
                                        onClick={() => router.push(`/site-visit/${visit.id}`)}
                                    >
                                        <TableCell className="py-6 font-semibold text-slate-700">
                                            <div className="flex items-center gap-2">
                                                <MapPin className="w-4 h-4 text-slate-400" />
                                                {visit.propertyInfo.location}
                                            </div>
                                            <div className="text-[10px] text-slate-300 font-mono tracking-tighter uppercase ml-6 mt-1">{visit.id.slice(0, 12)}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline" className="text-[10px] uppercase font-black bg-white rounded-none border-slate-900">{visit.propertyInfo.bhk} BHK</Badge>
                                                <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">{visit.propertyInfo.type}</span>
                                            </div>
                                            <div className="text-xs text-slate-400 mt-2 font-mono">{visit.propertyInfo.area} sqft</div>
                                        </TableCell>
                                        <TableCell className="text-center">
                                            <Badge variant={visit.projectId ? 'default' : 'secondary'} className="text-[10px] rounded-none uppercase font-bold tracking-widest">
                                                {visit.projectId ? `Project` : `Lead`}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right pr-6">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-slate-300 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDelete(visit.id);
                                                }}
                                            >
                                                <Trash className="w-4 h-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Mobile View: Cards */}
                    <div className="grid grid-cols-1 gap-4 md:hidden">
                        {visits.map(visit => (
                            <Card
                                key={visit.id}
                                className="rounded-xl border border-slate-200 overflow-hidden cursor-pointer"
                                onClick={() => router.push(`/site-visit/${visit.id}`)}
                            >
                                <CardContent className="p-0">
                                    <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                                        <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-slate-400 bg-white">
                                            {visit.propertyInfo.bhk} BHK • {visit.propertyInfo.type}
                                        </Badge>
                                        <span className="text-xs text-slate-400 tabular-nums text-right">
                                            {new Date(visit.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="p-4 space-y-4 text-left">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Property Location</p>
                                            <div className="flex items-center gap-2 font-bold text-slate-900 text-lg leading-tight">
                                                <MapPin className="w-4 h-4 text-primary shrink-0" />
                                                {visit.propertyInfo.location}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-3">
                                            <div>
                                                <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Area Detail</p>
                                                <p className="text-sm font-bold text-slate-900">{visit.propertyInfo.area} sqft</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Target Entity</p>
                                                <p className="text-sm font-bold text-slate-900 uppercase tracking-tighter truncate">{visit.projectId || visit.leadId || "Untitled"}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-2">
                                            <div className="text-[9px] font-bold text-slate-300 uppercase font-mono">{visit.id.slice(0, 8)}</div>
                                            <div className="flex gap-2 items-center">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-slate-300 hover:text-red-500"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(visit.id);
                                                    }}
                                                >
                                                    <Trash className="w-4 h-4" />
                                                </Button>
                                                <div className="text-xs font-bold text-primary flex items-center gap-1">
                                                    Full Survey <ChevronRight className="w-3 h-3" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}
