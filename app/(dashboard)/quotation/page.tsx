"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Quotation, Project } from "@/types";
import { Plus, Search, FileText, ChevronRight, Calculator, Edit, Eye } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/core";

export default function QuotationPage() {
    const [quotations, setQuotations] = useState<Quotation[]>([]);
    const [projects, setProjects] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [quotesRes, projectsRes] = await Promise.all([
                    fetch("/api/quotation"),
                    fetch("/api/projects")
                ]);

                const quotesData = await quotesRes.json();
                const projectsData = await projectsRes.json();

                const projectMap: Record<string, string> = {};
                if (Array.isArray(projectsData)) {
                    projectsData.forEach((p: Project) => {
                        projectMap[p.id] = p.name;
                    });
                }

                setQuotations(quotesData);
                setProjects(projectMap);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const filteredQuotations = quotations.filter(q => {
        const projectName = projects[q.projectId]?.toLowerCase() || "";
        return projectName.includes(search.toLowerCase()) || q.id.toLowerCase().includes(search.toLowerCase());
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-foreground">Estimation Archives</h2>
                    <p className="text-muted-foreground">Manage project quotations and financial drafts.</p>
                </div>
                <Button size="lg" asChild>
                    <Link href="/quotation/new">
                        <Plus className="w-5 h-5 mr-2" />
                        Create Quotation
                    </Link>
                </Button>
            </div>

            {/* Filters Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative col-span-1 md:col-span-2">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by project or ID..."
                        className="pl-10"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="border rounded-xl bg-card/50 shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="bg-card border-b">
                        <TableRow>
                            <TableHead className="font-bold py-4">Project</TableHead>
                            <TableHead className="font-bold">Version</TableHead>
                            <TableHead className="font-bold">Status</TableHead>
                            <TableHead className="font-bold">Final Price</TableHead>
                            <TableHead className="font-bold">Expires</TableHead>
                            <TableHead className="text-right pr-6 font-bold">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={6} className="text-center py-10">
                                <div className="flex animate-pulse gap-2 justify-center"><div className="w-2 h-2 bg-slate-200 rounded-full"></div><div className="w-2 h-2 bg-slate-200 rounded-full"></div><div className="w-2 h-2 bg-slate-200 rounded-full"></div></div>
                            </TableCell></TableRow>
                        ) : filteredQuotations.length === 0 ? (
                            <TableRow><TableCell colSpan={6} className="text-center py-20 text-slate-400 font-medium">No quotations found.</TableCell></TableRow>
                        ) : (
                            filteredQuotations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(quote => (
                                <TableRow
                                    key={quote.id}
                                    className="group hover:bg-slate-50/5 transition-colors cursor-pointer"
                                    onClick={() => router.push(`/quotation/${quote.id}`)}
                                >
                                    <TableCell className="py-4">
                                        <div className="font-bold text-slate-900">{projects[quote.projectId] || "Unknown Project"}</div>
                                        <div className="text-[10px] text-slate-400 font-mono tracking-tighter uppercase">{quote.id.slice(0, 12)}</div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="text-[10px] font-black">v{quote.version}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={quote.status === 'approved' ? 'default' : quote.status === 'rejected' ? 'destructive' : 'secondary'} className="capitalize">
                                            {quote.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="font-mono font-bold text-slate-900 tabular-nums">
                                        Rs. {quote.finalPrice?.toLocaleString() || quote.total?.toLocaleString()}
                                    </TableCell>
                                    <TableCell className="text-xs text-slate-500">
                                        {quote.validUntil ? new Date(quote.validUntil).toLocaleDateString() : "No expiry"}
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900"
                                                asChild
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <Link href={`/quotation/new?id=${quote.id}`}><Edit className="w-3 h-3 mr-1" /> Edit</Link>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-8 text-[10px] font-bold uppercase tracking-widest text-primary"
                                                asChild
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <Link href={`/quotation/${quote.id}`}><Eye className="w-3 h-3 mr-1" /> View</Link>
                                            </Button>
                                        </div>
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
