"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Quotation, Project } from "@/types";
import { Plus, Search, FileText, ChevronRight, Calculator, Edit, Eye, Clock, Trash } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Input, Card, CardContent } from "@/components/ui/core";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";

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

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to permanently delete this quotation?")) return;
        try {
            const res = await fetch(`/api/quotation/${id}`, { method: "DELETE" });
            if (res.ok) {
                setQuotations(quotations.filter(q => q.id !== id));
                toast.success("Quotation record erased");
            } else {
                toast.error("Failed to delete quotation");
            }
        } catch (e) {
            console.error(e);
            toast.error("Internal delete error");
        }
    };

    const filteredQuotations = quotations.filter(q => {
        const projectName = projects[q.projectId]?.toLowerCase() || "";
        return projectName.includes(search.toLowerCase()) || q.id.toLowerCase().includes(search.toLowerCase());
    });

    return (
        <div className="space-y-6">
            <PageHeader
                title="Estimation Archives"
                description="Manage project quotations and financial drafts."
                actions={
                    <Button asChild className="rounded-none bg-slate-900 text-white font-bold uppercase px-8 hover:bg-slate-800">
                        <Link href="/quotation/new">
                            <Plus className="w-4 h-4 mr-2" />
                            Create Quotation
                        </Link>
                    </Button>
                }
            />


            {/* Filters Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative col-span-1 md:col-span-2">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by project or ID..."
                        className="pl-10 h-12 md:h-10"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="py-20 text-center animate-pulse text-slate-400 font-serif">Auditing financial projections...</div>
            ) : filteredQuotations.length === 0 ? (
                <div className="py-20 text-center text-slate-400 border-2 border-dashed rounded-xl">No projections found</div>
            ) : (
                <>
                    {/* PC View: Table */}
                    <div className="hidden md:block border rounded-xl bg-card/50 shadow-sm overflow-hidden">
                        <Table>
                            <TableHeader className="bg-card border-b">
                                <TableRow>
                                    <TableHead className="font-bold py-4 px-6 border-r">Project Archive</TableHead>
                                    <TableHead className="font-bold text-center border-r">Version</TableHead>
                                    <TableHead className="font-bold text-center border-r">Status</TableHead>
                                    <TableHead className="font-bold text-right border-r px-6">Valuation (INR)</TableHead>
                                    <TableHead className="font-bold px-6 border-r">Expiry</TableHead>
                                    <th className="text-right pr-6 font-bold text-[11px] uppercase tracking-widest text-slate-400">Actions</th>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredQuotations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(quote => (
                                    <TableRow
                                        key={quote.id}
                                        className="group hover:bg-slate-50 transition-colors cursor-pointer"
                                        onClick={() => router.push(`/quotation/${quote.id}`)}
                                    >
                                        <TableCell className="py-6 px-6">
                                            <div className="font-bold text-slate-900 leading-tight">{projects[quote.projectId] || "Unknown Client"}</div>
                                            <div className="text-[10px] text-slate-300 font-mono tracking-tighter uppercase mt-0.5">{quote.id.slice(0, 12)}</div>
                                        </TableCell>
                                        <TableCell className="text-center font-mono text-xs border-l">v{quote.version}</TableCell>
                                        <TableCell className="text-center border-l bg-slate-50/20">
                                            <Badge variant={quote.status === 'approved' ? 'default' : quote.status === 'rejected' ? 'destructive' : 'secondary'} className="capitalize border-slate-900 bg-white rounded-none text-[10px] uppercase font-black tracking-widest">
                                                {quote.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="font-mono font-bold text-slate-900 tabular-nums text-right border-l px-6">
                                            {quote.finalPrice?.toLocaleString() || quote.total?.toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-[10px] text-slate-400 font-bold border-l px-6 uppercase tracking-widest">
                                            {quote.validUntil ? new Date(quote.validUntil).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }) : "--"}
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
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 text-slate-300 hover:text-red-600 hover:bg-red-50"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(quote.id);
                                                    }}
                                                    title="Delete Quotation"
                                                >
                                                    <Trash className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Mobile View: Cards */}
                    <div className="grid grid-cols-1 gap-4 md:hidden">
                        {filteredQuotations.map(quote => (
                            <Card
                                key={quote.id}
                                className="rounded-xl border border-slate-200 overflow-hidden cursor-pointer"
                                onClick={() => router.push(`/quotation/${quote.id}`)}
                            >
                                <CardContent className="p-0">
                                    <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                                        <Badge variant="outline" className="text-[9px] font-black uppercase tracking-widest border-slate-400 bg-white">
                                            Draft Projection v{quote.version}
                                        </Badge>
                                        <Badge variant={quote.status === 'approved' ? 'default' : quote.status === 'rejected' ? 'destructive' : 'secondary'} className="capitalize border-slate-900 bg-white rounded-none text-[8px] uppercase font-black">
                                            {quote.status}
                                        </Badge>
                                    </div>
                                    <div className="p-4 space-y-4">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Target Project</p>
                                            <h3 className="font-bold text-lg leading-tight text-slate-900 text-left">{projects[quote.projectId] || "Unknown Client"}</h3>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 border-y border-slate-50 py-3">
                                            <div>
                                                <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest text-left">Final Ledger</p>
                                                <p className="text-xl font-mono font-bold text-slate-900 leading-none mt-1 text-left">
                                                    {(quote.finalPrice || quote.total).toLocaleString()}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest text-left">Valid Until</p>
                                                <p className="text-sm font-bold text-slate-900 flex items-center gap-1 mt-1 text-left">
                                                    <Clock className="w-3 h-3 text-slate-300" /> {quote.validUntil ? new Date(quote.validUntil).toLocaleDateString() : "--"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-2">
                                            <div className="text-[9px] font-bold text-slate-300 uppercase font-mono">{quote.id.slice(0, 12)}</div>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900"
                                                    asChild
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <Link href={`/quotation/new?id=${quote.id}`}><Edit className="w-3 h-3" /></Link>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 text-[10px] font-bold uppercase tracking-widest text-slate-300 hover:text-red-500"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(quote.id);
                                                    }}
                                                >
                                                    <Trash className="w-3 h-3" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 text-[10px] font-bold uppercase tracking-widest text-primary"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        router.push(`/quotation/${quote.id}`);
                                                    }}
                                                >
                                                    View <ChevronRight className="w-3 h-3 ml-1" />
                                                </Button>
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
