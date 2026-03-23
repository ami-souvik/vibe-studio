"use client";

import { useEffect, useState } from "react";
import { SiteVisitDraft } from "@/types";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Plus } from "lucide-react";
import Link from "next/link";

export default function SiteVisitsPage() {
    const [visits, setVisits] = useState<SiteVisitDraft[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/site-visit")
            .then(res => res.json())
            .then(data => {
                setVisits(data);
                setLoading(false);
            });
    }, []);

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Site Visits</h2>
                <Button asChild>
                    <Link href="/leads">
                        <Plus className="w-4 h-4 mr-2" />
                        New Visit (Search Lead)
                    </Link>
                </Button>
            </div>

            <div className="border rounded-xl bg-white shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50">
                        <TableRow>
                            <TableHead>Location</TableHead>
                            <TableHead>Property</TableHead>
                            <TableHead>Created</TableHead>
                            <TableHead>Parent</TableHead>
                            <TableHead>Budget</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={6} className="text-center p-8">Loading visits...</TableCell></TableRow>
                        ) : visits.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center p-12 text-slate-400 font-medium">
                                    <div className="flex flex-col items-center gap-2">
                                        <MapPin className="w-8 h-8 opacity-20" />
                                        <p>No site visits recorded yet.</p>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            visits.map(visit => (
                                <TableRow key={visit.id} className="hover:bg-slate-50/50 transition-colors">
                                    <TableCell className="font-semibold text-slate-700">
                                        <div className="flex items-center gap-2">
                                            <MapPin className="w-3 h-3 text-slate-400" />
                                            {visit.propertyInfo.location}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Badge variant="outline" className="text-[10px]">{visit.propertyInfo.bhk} BHK</Badge>
                                            <span className="text-xs text-slate-500 uppercase font-bold tracking-tight">{visit.propertyInfo.type}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-xs text-slate-500">
                                        {new Date(visit.createdAt).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={visit.projectId ? 'default' : 'secondary'} className="text-[10px]">
                                            {visit.projectId ? `Project: ${visit.projectId.slice(-4)}` : `Lead: ${visit.leadId.slice(-4)}`}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-mono text-xs font-bold text-slate-600">
                                        ${visit.budget.min.toLocaleString()} - {visit.budget.max.toLocaleString()}
                                    </TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href={`/site-visit/${visit.id}`}>View Details</Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
