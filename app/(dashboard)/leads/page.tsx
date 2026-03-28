"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input, Select } from "@/components/ui/core";
import { Lead } from "@/types";
import { Plus, Phone, MessageCircle, Search, Filter, Check, ChevronRight, User, Trash } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/core";
import { toast } from "sonner";
import { LeadDialog } from "@/components/leads/lead-dialog";

import { PageHeader } from "@/components/dashboard/page-header";

export default function LeadsPage() {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [sourceFilter, setSourceFilter] = useState("all");
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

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
                toast.success("Status updated");
            }
        } catch (e) {
            console.error(e);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to permanently delete this lead?")) return;
        try {
            const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
            if (res.ok) {
                setLeads(leads.filter(l => l.id !== id));
                toast.success("Lead record purged");
            } else {
                toast.error("Failed to delete record");
            }
        } catch (e) {
            console.error(e);
            toast.error("Internal delete error");
        }
    };

    const isOverdue = (date?: string) => {
        if (!date) return false;
        return new Date(date) < new Date();
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Leads Pipeline"
                description="Manage and track your customer conversions."
                actions={
                    <>
                        <Button onClick={() => setIsCreateDialogOpen(true)}>
                            <Plus className="w-4 h-4 mr-2" />
                            Capture New Lead
                        </Button>
                        <LeadDialog
                            open={isCreateDialogOpen}
                            onOpenChange={setIsCreateDialogOpen}
                            onSuccess={(newLead) => setLeads([newLead, ...leads])}
                        />
                    </>
                }
            />


            {/* Filters Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative col-span-1 md:col-span-2">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by name or phone..."
                        className="pl-10 h-12 md:h-10"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-12 md:h-10">
                    <option value="all">All Statuses</option>
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="qualified">Qualified</option>
                    <option value="converted">Converted</option>
                    <option value="lost">Lost</option>
                </Select>
                <Select value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)} className="h-12 md:h-10">
                    <option value="all">All Sources</option>
                    <option value="facebook_ads">Facebook Ads</option>
                    <option value="whatsapp">WhatsApp</option>
                    <option value="referral">Referral</option>
                    <option value="other">Other</option>
                </Select>
            </div>

            {loading ? (
                <div className="py-20 text-center animate-pulse text-slate-400">Loading pipeline...</div>
            ) : leads.length === 0 ? (
                <div className="py-20 text-center text-slate-400 border-2 border-dashed rounded-xl font-medium uppercase tracking-widest text-[10px]">No records found</div>
            ) : (
                <>
                    {/* PC View: Table */}
                    <div className="hidden md:block border rounded-xl bg-card/50 shadow-sm overflow-hidden">
                        <Table>
                            <TableHeader className="bg-card border-b">
                                <TableRow>
                                    <TableHead className="font-bold py-4">Lead Name</TableHead>
                                    <TableHead className="font-bold">Contact Info</TableHead>
                                    <TableHead className="font-bold">Source</TableHead>
                                    <TableHead className="font-bold">Status</TableHead>
                                    <TableHead className="font-bold">Follow-up</TableHead>
                                    <TableHead className="text-right pr-6 font-bold">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {leads.map(lead => (
                                    <TableRow
                                        key={lead.id}
                                        className="group hover:bg-slate-50/5 transition-colors cursor-pointer"
                                        onClick={() => router.push(`/leads/${lead.id}`)}
                                    >
                                        <TableCell>
                                            <div className="font-bold">{lead.name}</div>
                                            <div className="text-[10px] text-slate-400 font-mono">{lead.id.slice(0, 8)}</div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-sm font-medium">{lead.phone}</div>
                                            {lead.email && <div className="text-xs text-slate-400 italic">{lead.email}</div>}
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant="outline" className="capitalize border-slate-900 bg-white rounded-none text-[10px] uppercase font-black tracking-widest">{lead.source?.replace('_', ' ') || "Referral"}</Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge variant={lead.status === 'converted' ? 'default' : lead.status === 'lost' ? 'destructive' : 'secondary'} className="capitalize">
                                                {lead.status}
                                            </Badge>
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
                                                    size="icon-sm"
                                                    className="text-blue-600 bg-blue-50"
                                                    asChild
                                                    onClick={(e) => e.stopPropagation()}
                                                >
                                                    <a href={`tel:${lead.phone}`}><Phone className="w-4 h-4" /></a>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    className="text-green-600 bg-green-50"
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
                                                        size="icon-sm"
                                                        className="text-indigo-600 bg-indigo-50"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleStatusUpdate(lead.id, 'contacted');
                                                        }}
                                                        title="Mark as Contacted"
                                                    >
                                                        <Check className="w-4 h-4" />
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    className="text-slate-400 hover:text-red-600 hover:bg-red-50"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(lead.id);
                                                    }}
                                                    title="Delete Lead"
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
                        {leads.map(lead => (
                            <Card key={lead.id} className="rounded-xl border border-slate-200 overflow-hidden" onClick={() => router.push(`/leads/${lead.id}`)}>
                                <CardContent className="p-4 space-y-4">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <h3 className="font-bold text-lg leading-tight">{lead.name}</h3>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="outline" className="capitalize border-slate-900 bg-white rounded-none text-[9px] uppercase font-black tracking-widest">{lead.source?.replace('_', ' ') || "Source"}</Badge>
                                                <span className="text-[10px] text-slate-300 font-mono">{lead.id.slice(0, 8)}</span>
                                            </div>
                                        </div>
                                        <Badge variant={lead.status === 'converted' ? 'default' : lead.status === 'lost' ? 'destructive' : 'secondary'} className="capitalize">
                                            {lead.status}
                                        </Badge>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 py-2 border-y border-slate-50">
                                        <div className="space-y-1 text-slate-500">
                                            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-300">Contact</p>
                                            <p className="text-sm font-medium">{lead.phone}</p>
                                        </div>
                                        <div className="space-y-1 text-slate-500">
                                            <p className="text-[9px] font-bold uppercase tracking-widest text-slate-300">Follow Up</p>
                                            <p className={`text-sm font-bold ${isOverdue(lead.next_follow_up) ? 'text-red-500' : 'text-slate-900'}`}>
                                                {lead.next_follow_up ? new Date(lead.next_follow_up).toLocaleDateString() : "None"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex justify-between items-center pt-2">
                                        <div className="flex gap-3">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-full"
                                                asChild
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <a href={`tel:${lead.phone}`}><Phone className="w-5 h-5" /></a>
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 text-green-600 bg-green-50 hover:bg-green-100 rounded-full"
                                                asChild
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <a href={`https://wa.me/${(lead.phone || '').replace(/\D/g, '')}`} target="_blank" rel="noreferrer">
                                                    <MessageCircle className="w-5 h-5" />
                                                </a>
                                            </Button>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-10 w-10 text-slate-300 hover:text-red-600"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDelete(lead.id);
                                                }}
                                            >
                                                <Trash className="w-5 h-5" />
                                            </Button>
                                            <Button variant="ghost" className="text-xs font-bold group" onClick={() => router.push(`/leads/${lead.id}`)}>
                                                Details <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                                            </Button>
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
