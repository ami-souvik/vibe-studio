"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input, Select } from "@/components/ui/core";
import { Lead } from "@/types";
import { Plus, Phone, MessageCircle, Search, Filter, Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";

export default function LeadsPage() {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [sourceFilter, setSourceFilter] = useState("all");

    const router = useRouter();

    useEffect(() => {
        const query = new URLSearchParams();
        if (search) query.set("search", search);
        if (statusFilter !== "all") query.set("status", statusFilter);
        if (sourceFilter !== "all") query.set("source", sourceFilter);

        fetch(`/api/leads?${query.toString()}`)
            .then(res => res.json())
            .then(data => {
                setLeads(data);
                setLoading(false);
            });
    }, [search, statusFilter, sourceFilter]);

    const handleStatusUpdate = async (id: string, newStatus: string) => {
        try {
            const res = await fetch(`/api/leads/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            if (res.ok) {
                setLeads(leads.map(l => l.id === id ? { ...l, status: newStatus as any } : l));
            }
        } catch (e) {
            console.error(e);
        }
    };

    const isOverdue = (date?: string) => {
        if (!date) return false;
        return new Date(date) < new Date();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-foreground">Leads Pipeline</h2>
                    <p className="text-muted-foreground">Manage and track your customer conversions.</p>
                </div>
                <Button size="lg" asChild>
                    <Link href="/leads/new">
                        <Plus className="w-5 h-5" />
                        Capture New Lead
                    </Link>
                </Button>
            </div>

            {/* Filters Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 rounded-xl">
                <div className="relative col-span-1 md:col-span-2">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by name or phone..."
                        className="pl-10"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                    <option value="all">All Statuses</option>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="converted">Converted</option>
                    <option value="lost">Lost</option>
                </Select>
                <Select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
                    <option value="all">All Sources</option>
                    <option value="facebook_ads">Facebook Ads</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="referral">Referral</option>
                    <option value="other">Other</option>
                </Select>
            </div>

            <div className="border rounded-xl bg-card/50 shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="bg-card border-b">
                        <TableRow>
                            <TableHead className="font-bold py-4">Lead Name</TableHead>
                            <TableHead className="font-bold">Contact Info</TableHead>
                            <TableHead className="font-bold">Source</TableHead>
                            <TableHead className="font-bold">Status</TableHead>
                            <TableHead className="font-bold">Budget</TableHead>
                            <TableHead className="font-bold">Follow-up</TableHead>
                            <TableHead className="text-right pr-6 font-bold">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={7} className="text-center py-10">
                                <div className="flex animate-pulse gap-2 justify-center"><div className="w-2 h-2 bg-slate-200 rounded-full"></div><div className="w-2 h-2 bg-slate-200 rounded-full"></div><div className="w-2 h-2 bg-slate-200 rounded-full"></div></div>
                            </TableCell></TableRow>
                        ) : leads.length === 0 ? (
                            <TableRow><TableCell colSpan={7} className="text-center py-20 text-slate-400 font-medium">No leads match your search criteria.</TableCell></TableRow>
                        ) : (
                            leads.map(lead => (
                                <TableRow
                                    key={lead.id}
                                    className="group hover:bg-slate-50/5 transition-colors cursor-pointer"
                                    onClick={() => router.push(`/leads/${lead.id}`)}
                                >
                                    <TableCell className="py-4">
                                        <div className="font-bold">{lead.name}</div>
                                        <div className="text-[10px] text-slate-400 font-mono">{lead.id.slice(0, 8)}</div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm font-medium">{lead.phone}</div>
                                        {lead.email && <div className="text-xs text-slate-400 italic">{lead.email}</div>}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="text-[10px] capitalize bg-slate-50/5">{lead.source?.replace('_', ' ') || "Referral"}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={lead.status === 'converted' ? 'default' : lead.status === 'lost' ? 'destructive' : 'secondary'} className="capitalize">
                                            {lead.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-sm font-semibold text-slate-700">
                                        {lead.budget_range || "N/A"}
                                    </TableCell>
                                    <TableCell>
                                        {lead.next_follow_up ? (
                                            <div className="flex flex-col">
                                                <span className={`text-xs font-bold ${isOverdue(lead.next_follow_up) ? 'text-red-500' : 'text-slate-500'}`}>
                                                    {new Date(lead.next_follow_up).toLocaleDateString()}
                                                </span>
                                                <span className="text-[10px] text-slate-400 capitalize">Assigned</span>
                                            </div>
                                        ) : (
                                            <span className="text-xs text-slate-300 italic">None set</span>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right pr-6">
                                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-blue-600 bg-blue-50 hover:bg-blue-100"
                                                asChild
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <a href={`tel:${lead.phone}`}><Phone className="w-4 h-4" /></a>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-green-600 bg-green-50 hover:bg-green-100"
                                                asChild
                                                title="WhatsApp"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <a href={`https://wa.me/${(lead.phone || '').replace(/\D/g, '')}`} target="_blank" rel="noreferrer">
                                                    <MessageCircle className="w-4 h-4" />
                                                </a>
                                            </Button>
                                            {lead.status === 'new' && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleStatusUpdate(lead.id, 'contacted');
                                                    }}
                                                    title="Mark as Contacted"
                                                >
                                                    <Check className="w-4 h-4" />
                                                </Button>
                                            )}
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
