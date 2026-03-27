"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Payment, Project } from "@/types";
import { Plus, Search, Landmark, ChevronRight, Calculator, Edit, Eye, ShieldCheck, DollarSign, Trash } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Input, Card, CardContent } from "@/components/ui/core";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";

export default function PaymentsPage() {
    const [payments, setPayments] = useState<Payment[]>([]);
    const [projects, setProjects] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [paymentsRes, projectsRes] = await Promise.all([
                    fetch("/api/payments"),
                    fetch("/api/projects")
                ]);

                const payData = await paymentsRes.json();
                const projectsData = await projectsRes.json();

                const projectMap: Record<string, string> = {};
                if (Array.isArray(projectsData)) {
                    projectsData.forEach((p: Project) => {
                        projectMap[p.id] = p.name;
                    });
                }

                setPayments(payData);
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
        if (!confirm("Are you sure you want to permanently delete this payment record?")) return;
        try {
            const res = await fetch(`/api/payments/${id}`, { method: "DELETE" });
            if (res.ok) {
                setPayments(payments.filter(p => p.id !== id));
                toast.success("Payment record purged");
            } else {
                toast.error("Failed to delete record");
            }
        } catch (e) {
            console.error(e);
            toast.error("Internal delete error");
        }
    };

    const filteredPayments = payments.filter(p => {
        const projectName = projects[p.projectId]?.toLowerCase() || "";
        return projectName.includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase());
    });

    return (
        <div className="space-y-6">
            <PageHeader
                title="Capital Flow"
                description="Manage project milestones and financial incoming ledger."
                actions={
                    <Button asChild className="rounded-none bg-slate-900 text-white font-bold uppercase px-8 hover:bg-slate-800">
                        <Link href="/payments/new">
                            <Plus className="w-4 h-4 mr-2" />
                            Record Payment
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
                <div className="py-20 text-center animate-pulse text-slate-400 font-serif">Auditing capital archives...</div>
            ) : filteredPayments.length === 0 ? (
                <div className="py-20 text-center text-slate-400 border-2 border-dashed rounded-xl">No records found</div>
            ) : (
                <>
                    {/* PC View: Table */}
                    <div className="hidden md:block border rounded-xl bg-card/50 shadow-sm overflow-hidden">
                        <Table>
                            <TableHeader className="bg-card border-b">
                                <TableRow>
                                    <TableHead className="font-bold py-4 px-6 border-r">Project Archive</TableHead>
                                    <TableHead className="font-bold text-center border-r">Milestone</TableHead>
                                    <TableHead className="font-bold text-right border-r px-6">Amount (INR)</TableHead>
                                    <TableHead className="font-bold text-center border-r">Status</TableHead>
                                    <TableHead className="font-bold border-r px-6">Recorded</TableHead>
                                    <th className="text-right pr-6 font-bold text-[11px] uppercase tracking-widest text-slate-400">Actions</th>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPayments.sort((a, b) => new Date(b.recordedAt || 0).getTime() - new Date(a.recordedAt || 0).getTime()).map(p => (
                                    <TableRow
                                        key={p.id}
                                        className="group hover:bg-slate-50 transition-colors cursor-pointer"
                                        onClick={() => router.push(`/projects/${p.projectId}`)}
                                    >
                                        <TableCell className="py-6 px-6">
                                            <div className="font-bold text-slate-900 leading-tight">
                                                {projects[p.projectId] || "Unknown Client"}
                                            </div>
                                            <div className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter mt-0.5 font-mono">ID: {p.id.slice(0, 8).toUpperCase()}</div>
                                        </TableCell>
                                        <TableCell className="text-center font-bold text-xs border-l bg-slate-50/20">
                                            <Badge className="bg-white text-slate-900 rounded-none border-slate-900 text-[10px] px-3 font-black uppercase tracking-widest">
                                                {p.milestone}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="font-mono font-bold text-slate-900 tabular-nums text-right border-l px-6">
                                            {p.amount.toLocaleString()}
                                        </TableCell>
                                        <TableCell className="text-center border-l">
                                            <div className="flex items-center justify-center gap-1.5 font-black text-[9px] uppercase tracking-widest text-green-600 bg-green-50/50 py-1.5">
                                                <ShieldCheck className="w-3 h-3" /> {p.status}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-[10px] text-slate-400 font-bold border-l px-6 uppercase tracking-widest">
                                            {p.recordedAt ? new Date(p.recordedAt).toLocaleDateString() : "--"}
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
                                                    <Link href={`/payments/new?id=${p.id}`}><Edit className="w-3 h-3 mr-1" /> Edit</Link>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 text-[10px] font-bold uppercase tracking-widest text-primary"
                                                    asChild
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <Link href={`/projects/${p.projectId}`}><ChevronRight className="h-4 w-4 mr-1 text-primary" /> View</Link>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 w-8 text-slate-300 hover:text-red-600 hover:bg-red-50"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(p.id);
                                                    }}
                                                    title="Delete Payment"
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
                        {filteredPayments.map(p => (
                            <Card
                                key={p.id}
                                className="rounded-xl border border-slate-200 overflow-hidden cursor-pointer"
                                onClick={() => router.push(`/projects/${p.projectId}`)}
                            >
                                <CardContent className="p-0">
                                    <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                                        <Badge className="bg-white text-slate-900 rounded-none border-slate-900 text-[9px] px-3 font-black uppercase tracking-widest">
                                            {p.milestone} Milestone
                                        </Badge>
                                        <div className="flex items-center gap-1 font-black text-[9px] uppercase tracking-widest text-green-600">
                                            <ShieldCheck className="w-3 h-3" /> {p.status}
                                        </div>
                                    </div>
                                    <div className="p-4 space-y-4">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">Target Archive</p>
                                            <h3 className="font-bold text-lg leading-tight text-slate-900 text-left">{projects[p.projectId] || "Unknown Client"}</h3>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 border-y border-slate-50 py-3">
                                            <div>
                                                <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest text-left">Capital In</p>
                                                <p className="text-xl font-mono font-bold text-slate-900 leading-none mt-1 text-left">
                                                    {p.amount.toLocaleString()}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest text-left">Date</p>
                                                <p className="text-sm font-bold text-slate-900 mt-1 text-left">
                                                    {p.recordedAt ? new Date(p.recordedAt).toLocaleDateString() : "--"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-2">
                                            <div className="text-[9px] font-bold text-slate-300 uppercase font-mono">{p.id.slice(0, 12)}</div>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900"
                                                    asChild
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <Link href={`/payments/new?id=${p.id}`}><Edit className="w-3 h-3" /></Link>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="h-8 text-slate-300 hover:text-red-500"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(p.id);
                                                    }}
                                                >
                                                    <Trash className="w-4 h-4" />
                                                </Button>
                                                <div className="text-xs font-bold text-primary flex items-center gap-1" onClick={(e) => {
                                                    e.stopPropagation();
                                                    router.push(`/projects/${p.projectId}`);
                                                }}>
                                                    Project <ChevronRight className="w-3 h-3" />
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
