"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Payment, Project } from "@/types";
import { Plus, Search, Landmark, ChevronRight, Calculator, Edit, Eye, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/core";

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

    const filteredPayments = payments.filter(p => {
        const projectName = projects[p.projectId]?.toLowerCase() || "";
        return projectName.includes(search.toLowerCase()) || p.id.toLowerCase().includes(search.toLowerCase());
    });

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-foreground">Capital Flow</h2>
                    <p className="text-muted-foreground">Manage project milestones and financial incoming ledger.</p>
                </div>
                <Button size="lg" asChild>
                    <Link href="/payments/new">
                        <Plus className="w-5 h-5 mr-2" />
                        Record Payment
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
                            <TableHead className="font-bold py-4 px-6 border-r border-slate-100">Project Archive</TableHead>
                            <TableHead className="font-bold text-center border-r border-slate-100">Milestone</TableHead>
                            <TableHead className="font-bold text-right border-r border-slate-100 px-6">Amount (INR)</TableHead>
                            <TableHead className="font-bold text-center border-r border-slate-100">Status</TableHead>
                            <TableHead className="font-bold border-r border-slate-100">Recorded Date</TableHead>
                            <th className="text-right pr-6 font-bold text-[11px] uppercase tracking-widest text-slate-400">Actions</th>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={6} className="text-center py-10">
                                <div className="flex animate-pulse gap-2 justify-center"><div className="w-2 h-2 bg-slate-200 rounded-full"></div><div className="w-2 h-2 bg-slate-200 rounded-full"></div><div className="w-2 h-2 bg-slate-200 rounded-full"></div></div>
                            </TableCell></TableRow>
                        ) : filteredPayments.length === 0 ? (
                            <TableRow><TableCell colSpan={6} className="text-center py-20 text-slate-400 font-medium">No records match your ledger query.</TableCell></TableRow>
                        ) : (
                            filteredPayments.sort((a, b) => new Date(b.recordedAt || 0).getTime() - new Date(a.recordedAt || 0).getTime()).map(p => (
                                <TableRow
                                    key={p.id}
                                    className="group hover:bg-slate-50/5 transition-colors cursor-pointer"
                                    onClick={() => router.push(`/projects/${p.projectId}`)}
                                >
                                    <TableCell className="py-4 px-6">
                                        <div className="font-bold text-slate-900 leading-tight">
                                            {projects[p.projectId] || "Unknown Project"}
                                        </div>
                                        <div className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter mt-0.5 font-mono">ID: {p.id.slice(0, 8).toUpperCase()}</div>
                                    </TableCell>
                                    <TableCell className="text-center font-bold text-xs border-l border-slate-100">
                                        <Badge className="bg-slate-100 text-slate-900 rounded-none text-[10px] px-3">{p.milestone}</Badge>
                                    </TableCell>
                                    <TableCell className="font-mono font-bold text-slate-900 tabular-nums text-right border-l border-slate-100 px-6">
                                        {p.amount.toLocaleString()}
                                    </TableCell>
                                    <TableCell className="text-center border-l border-slate-100">
                                        <div className="flex items-center justify-center gap-1.5 font-bold text-[9px] uppercase tracking-widest text-green-600">
                                            <ShieldCheck className="w-3 h-3" /> {p.status}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-xs text-slate-500 border-l border-slate-100">
                                        {p.recordedAt ? new Date(p.recordedAt).toLocaleDateString() : "Pending"}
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
