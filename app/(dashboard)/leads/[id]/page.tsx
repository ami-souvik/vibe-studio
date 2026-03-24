"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Lead, CallLog, Task, SiteVisitDraft } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Input, Select, Textarea } from "@/components/ui/core";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Phone, Mail, Calendar, MapPin, DollarSign, Target, Plus, CheckCircle2, AlertCircle, XCircle, ArrowRightCircle, Clock, Trash, Loader2, MessageCircle, MoreVertical, Edit2, Check, X, Home, User, Eye, ClipboardList } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";

export default function LeadDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [lead, setLead] = useState<Lead | null>(null);
    const [callLogs, setCallLogs] = useState<CallLog[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [siteVisits, setSiteVisits] = useState<SiteVisitDraft[]>([]);
    const [loading, setLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [editForm, setEditForm] = useState<Partial<Lead>>({});

    // Call log form
    const [showLogForm, setShowLogForm] = useState(false);
    const [newLog, setNewLog] = useState({ summary: "", next_step: "", follow_up_date: "" });

    // Task form
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [newTask, setNewTask] = useState({ title: "", dueDate: "" });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [leadRes, logsRes, tasksRes, visitsRes] = await Promise.all([
                    fetch(`/api/leads/${id}`),
                    fetch(`/api/call-logs?leadId=${id}`),
                    fetch(`/api/tasks?entityId=${id}&entityType=lead`),
                    fetch(`/api/site-visit?leadId=${id}`)
                ]);
                const leadData = await leadRes.json();
                setLead(leadData);
                setCallLogs(await logsRes.json());
                setTasks(await tasksRes.json());
                setSiteVisits(await visitsRes.json());
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const [isConverting, setIsConverting] = useState(false);

    const convertToProject = async () => {
        if (!lead || !confirm(`Are you sure you want to convert ${lead.name} to a project?`)) return;
        setIsConverting(true);
        try {
            const projectRes = await fetch("/api/projects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: `${lead.name}'s Interior Project`,
                    leadId: id,
                    status: "planning"
                }),
            });

            if (projectRes.ok) {
                const newProject = await projectRes.json();
                // Update lead status to converted
                await fetch(`/api/leads/${id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: "converted" }),
                });
                router.push(`/projects/${newProject.id}`);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsConverting(false);
        }
    };

    const deleteLead = async () => {
        if (!confirm("Are you sure you want to delete this lead? This action cannot be undone.")) return;
        setIsUpdating(true);
        try {
            const res = await fetch(`/api/leads/${id}`, { method: "DELETE" });
            if (res.ok) {
                router.push("/leads");
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsUpdating(false);
        }
    };

    const updateLead = async (data: Partial<Lead>) => {
        setIsUpdating(true);
        try {
            const res = await fetch(`/api/leads/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            if (res.ok) {
                const updated = await res.json();
                setLead(updated);
                setIsEditDialogOpen(false);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsUpdating(false);
        }
    };

    const handleEditClick = () => {
        if (lead) {
            setEditForm({
                name: lead.name,
                phone: lead.phone,
                email: lead.email,
                source: lead.source,
                status: lead.status
            });
            setIsEditDialogOpen(true);
        }
    };

    const addCallLog = async () => {
        if (!newLog.summary || !newLog.next_step) return;
        setIsUpdating(true);
        try {
            const res = await fetch("/api/call-logs", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...newLog, leadId: id }),
            });
            if (res.ok) {
                const saved = await res.json();
                setCallLogs([saved, ...callLogs]);
                setShowLogForm(false);
                setNewLog({ summary: "", next_step: "", follow_up_date: "" });
                // Refresh lead for follow-up data
                const leadRes = await fetch(`/api/leads/${id}`);
                setLead(await leadRes.json());
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsUpdating(false);
        }
    };

    const addTask = async () => {
        if (!newTask.title || !newTask.dueDate) return;
        setIsUpdating(true);
        try {
            const res = await fetch("/api/tasks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...newTask, entityId: id, entityType: "lead" }),
            });
            if (res.ok) {
                const saved = await res.json();
                setTasks([saved, ...tasks]);
                setShowTaskForm(false);
                setNewTask({ title: "", dueDate: "" });
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsUpdating(false);
        }
    };

    const toggleTaskStatus = async (task: Task) => {
        const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
        try {
            const res = await fetch(`/api/tasks/${task.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: nextStatus, parentPK: `LEAD#${id}` }),
            });
            if (res.ok) {
                setTasks(tasks.map(t => t.id === task.id ? { ...t, status: nextStatus } : t));
            }
        } catch (e) {
            console.error(e);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
    );

    if (!lead) return <div>Lead not found.</div>;

    return (
        <>
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="max-w-2xl bg-card border-none shadow-2xl rounded-3xl p-8">
                    <DialogHeader>
                        <DialogTitle className="text-2xl font-black">Edit Lead Information</DialogTitle>
                        <DialogDescription className="text-slate-500">Update the contact details for this lead below.</DialogDescription>
                    </DialogHeader>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-8">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Full Name</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <Input
                                    value={editForm.name || ""}
                                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                    placeholder="e.g. Rahul Sharma"
                                    className="pl-10 h-10 rounded-xl"
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Phone Number</Label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <Input
                                    value={editForm.phone || ""}
                                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                    placeholder="+91 98765 43210"
                                    className="pl-10 h-10 rounded-xl"
                                    required
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Email (Optional)</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <Input
                                    value={editForm.email || ""}
                                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                    placeholder="rahul@example.com"
                                    className="pl-10 h-10 rounded-xl"
                                />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Source</Label>
                                <Select
                                    value={editForm.source || ""}
                                    onChange={(e) => setEditForm({ ...editForm, source: e.target.value as any })}
                                    className="h-10 rounded-xl"
                                >
                                    <option value="facebook_ads">Facebook Ads</option>
                                    <option value="whatsapp">WhatsApp</option>
                                    <option value="referral">Referral</option>
                                    <option value="other">Other</option>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Status</Label>
                                <Select
                                    value={editForm.status || ""}
                                    onChange={(e) => setEditForm({ ...editForm, status: e.target.value as any })}
                                    className="h-10 rounded-xl"
                                >
                                    <option value="new">New</option>
                                    <option value="contacted">Contacted</option>
                                    <option value="qualified">Qualified</option>
                                    <option value="converted">Converted</option>
                                    <option value="lost">Lost</option>
                                </Select>
                            </div>
                        </div>
                    </div>
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="ghost" onClick={() => setIsEditDialogOpen(false)} className="rounded-xl">Cancel</Button>
                        <Button onClick={() => updateLead(editForm)} disabled={isUpdating} className="rounded-xl px-8 bg-primary">
                            {isUpdating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Update Contact
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <div className="space-y-4 max-w-6xl mx-auto">
                {/* Header & Status Workflow */}
                <div className="flex flex-col gap-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-2xl font-extrabold tracking-tight">{lead.name}</h1>
                                <div className="flex items-center gap-1">
                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleEditClick}>
                                        <Edit2 className="w-4 h-4 text-slate-400" />
                                    </Button>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-600 hover:bg-red-50" onClick={deleteLead}>
                                        <Trash className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                            <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
                                <Phone className="w-4 h-4" /> {lead.phone}
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                size="lg"
                                variant="outline"
                                className="border-green-600 text-green-600 hover:bg-green-50"
                                onClick={convertToProject}
                                disabled={isConverting || isUpdating}
                            >
                                {isConverting ? (
                                    <>
                                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                        Converting...
                                    </>
                                ) : (
                                    "Convert to Project"
                                )}
                            </Button>
                        </div>
                    </div>

                    <div className="bg-card p-4 rounded-3xl border border-white/5 shadow-sm">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-3">Update Lead Progress</p>
                        <div className="flex gap-2">
                            {lead.status === "new" && (
                                <Button onClick={() => updateLead({ status: "contacted" })} className="flex-1 h-12 rounded-xl font-bold bg-primary hover:bg-primary/90">
                                    Mark as Contacted
                                </Button>
                            )}
                            {lead.status === "contacted" && (
                                <Button onClick={() => updateLead({ status: "qualified" })} className="flex-1 h-12 rounded-xl font-bold bg-primary hover:bg-primary/90">
                                    Mark as Qualified
                                </Button>
                            )}
                            {lead.status === "qualified" && (
                                <Button onClick={() => updateLead({ status: "converted" })} className="flex-1 h-12 rounded-xl font-bold bg-green-600 hover:bg-green-700">
                                    Mark as Converted
                                </Button>
                            )}
                            {lead.status !== "lost" && (
                                <Button
                                    variant="outline"
                                    onClick={() => updateLead({ status: "lost" })}
                                    className={`h-12 rounded-xl font-bold border-red-200 text-red-600 hover:bg-red-50 ${["new", "contacted", "qualified"].includes(lead.status) ? "w-1/3" : "flex-1"}`}
                                >
                                    Mark as Lost
                                </Button>
                            )}
                            {lead.status === "converted" && (
                                <div className="flex-1 h-12 flex items-center justify-center rounded-xl bg-green-50 text-green-700 font-bold border border-green-100">
                                    <Check className="w-4 h-4 mr-2" /> Lead Converted
                                </div>
                            )}
                            {lead.status === "lost" && (
                                <div className="flex-1 h-12 flex items-center justify-center rounded-xl bg-red-50 text-red-700 font-bold border border-red-100">
                                    <XCircle className="w-4 h-4 mr-2" /> Lead Lost
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
                    <div className="lg:col-span-2 space-y-4">
                        {/* Quick Stats */}
                        <div className="grid grid-cols-3 gap-2">
                            <LeadStat label="Budget" value={lead.budget_range || "N/A"} icon={<DollarSign className="w-4 h-4" />} color="bg-orange-200/10 text-orange-400" />
                            <LeadStat label="Property" value={`${lead.bhk || "-"} BHK ${lead.property_type || ""}`} icon={<Home className="w-4 h-4" />} color="bg-blue-200/10 text-blue-400" />
                            <LeadStat label="Location" value={lead.location || "N/A"} icon={<MapPin className="w-4 h-4" />} color="bg-green-200/10 text-green-400" />
                        </div>

                        {/* Call Logs */}
                        <Card className="rounded-3xl border border-white/5">
                            <CardHeader className="flex flex-row items-center justify-between border-b px-6 py-4 bg-card">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-white border flex items-center justify-center text-primary shadow-sm"><Phone className="w-5 h-5" /></div>
                                    <div>
                                        <CardTitle className="text-lg">Interaction Timeline</CardTitle>
                                        <CardDescription className="text-xs">Communication history & follow-ups</CardDescription>
                                    </div>
                                </div>
                                <Button size="sm" onClick={() => setShowLogForm(!showLogForm)}>{showLogForm ? "Cancel" : "Add Log"}</Button>
                            </CardHeader>
                            <CardContent className="p-0">
                                {showLogForm && (
                                    <div className="p-6 border-b space-y-2 transition-all animate-in slide-in-from-top duration-300">
                                        <div className="grid grid-cols-2 gap-4">
                                            <Input placeholder="Call Summary..." value={newLog.summary} onChange={(e) => setNewLog({ ...newLog, summary: e.target.value })} />
                                            <Input placeholder="Next Step..." value={newLog.next_step} onChange={(e) => setNewLog({ ...newLog, next_step: e.target.value })} />
                                        </div>
                                        <div className="flex gap-4 items-end">
                                            <div className="flex-1 space-y-1">
                                                <Label className="text-[10px] uppercase font-bold text-slate-400">Next Follow-up Date</Label>
                                                <Input type="date" value={newLog.follow_up_date} onChange={(e) => setNewLog({ ...newLog, follow_up_date: e.target.value })} />
                                            </div>
                                            <Button onClick={addCallLog} disabled={isUpdating} className="h-10 px-8">Save Interaction</Button>
                                        </div>
                                    </div>
                                )}
                                <div className="divide-y">
                                    {callLogs.length === 0 && <div className="p-12 text-center text-slate-400">No calls recorded yet.</div>}
                                    {callLogs.map((log) => (
                                        <div key={log.id} className="p-6 hover:bg-slate-50/5 transition-colors group">
                                            <div className="flex justify-between items-start mb-2">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(log.date).toLocaleString()}</span>
                                                <Badge variant="outline" className="text-[10px]">Interaction Log</Badge>
                                            </div>
                                            <p className="font-medium leading-relaxed mb-4">{log.summary}</p>
                                            <div className="flex items-center gap-4 text-xs font-bold">
                                                <div className="flex items-center gap-1.5 text-primary bg-primary/5 px-2.5 py-1 rounded-lg">
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                    <span>NEXT: {log.next_step}</span>
                                                </div>
                                                {log.follow_up_date && (
                                                    <div className="flex items-center gap-1.5 text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                                                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                                                        <span>PLAN: {new Date(log.follow_up_date).toLocaleDateString()}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Site Visits Section */}
                        <Card className="rounded-3xl border border-white/5">
                            <CardHeader className="flex flex-row items-center justify-between border-b px-6 py-4 bg-card">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-white border flex items-center justify-center text-primary shadow-sm"><ClipboardList className="w-5 h-5" /></div>
                                    <div>
                                        <CardTitle className="text-lg">Site Visits</CardTitle>
                                        <CardDescription className="text-xs">Physical inspection logs & measurements</CardDescription>
                                    </div>
                                </div>
                                <Button size="sm" asChild>
                                    <a href={`/site-visit/new?leadId=${lead.id}`}>Start New Visit</a>
                                </Button>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="divide-y">
                                    {siteVisits.length === 0 && <div className="p-12 text-center text-slate-400">No site visits recorded yet.</div>}
                                    {siteVisits.map((visit) => (
                                        <div key={visit.id} className="p-6 hover:bg-slate-50/5 transition-colors group">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(visit.createdAt).toLocaleString()}</span>
                                                    <h3 className="text-sm font-bold mt-1 capitalize">{visit.propertyInfo.type} - {visit.propertyInfo.bhk} BHK</h3>
                                                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3" /> {visit.propertyInfo.location}</p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Badge variant="outline" className="text-[10px] bg-slate-50">Draft Visit</Badge>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                                                        <a href={`/site-visit/${visit.id}`}><Eye className="w-4 h-4" /></a>
                                                    </Button>
                                                </div>
                                            </div>
                                            {visit.notes && <p className="text-xs text-slate-600 line-clamp-2 italic">"{visit.notes}"</p>}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-4">
                        {/* Actionable Tasks */}
                        <Card className="border-primary/20 bg-primary/5">
                            <CardHeader className="flex flex-row items-center justify-between pb-2">
                                <p className="text-sm flex items-center gap-2 font-bold uppercase text-slate-400">
                                    <CheckSquare className="w-4 h-4" /> Next Steps
                                </p>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setShowTaskForm(!showTaskForm)}><Plus className="w-4 h-4" /></Button>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {showTaskForm && (
                                    <div className="p-4 bg-white rounded-xl border border-primary/10 shadow-sm space-y-3 animate-in fade-in duration-200">
                                        <Input placeholder="Task description..." value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} className="text-sm" />
                                        <Input type="date" value={newTask.dueDate} onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })} className="text-xs h-8" />
                                        <Button size="sm" className="w-full" onClick={addTask} disabled={isUpdating}>Create Action</Button>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    {tasks.map((task) => (
                                        <div key={task.id} className="flex items-center justify-between p-3 rounded-xl border border-white/5 group">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <button
                                                    onClick={() => toggleTaskStatus(task)}
                                                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${task.status === 'completed' ? 'bg-green-500 border-green-500 text-white' : 'border-slate-200 hover:border-primary'
                                                        }`}
                                                >
                                                    {task.status === 'completed' && <Check className="w-3 h-3" />}
                                                </button>
                                                <div className="overflow-hidden">
                                                    <p className={`text-xs font-bold leading-tight truncate ${task.status === 'completed' ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{task.title}</p>
                                                    <p className="text-[10px] text-slate-400">{new Date(task.dueDate).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                            {new Date(task.dueDate) < new Date() && task.status === 'pending' && (
                                                <Badge variant="destructive" className="text-[8px] h-4">OVERDUE</Badge>
                                            )}
                                        </div>
                                    ))}
                                    {tasks.length === 0 && <p className="text-[10px] text-center text-slate-400 py-4 italic">No pending actions.</p>}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Contact Card */}
                        <Card>
                            <CardHeader className="pb-2"><p className="text-sm font-bold uppercase text-slate-400">Context</p></CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex justify-between">
                                    <Label className="text-[10px] text-slate-400">Email Address</Label>
                                    <p className="text-sm font-medium truncate">{lead.email || "No email linked"}</p>
                                </div>
                                <div className="flex justify-between">
                                    <Label className="text-[10px] text-slate-400">Initial Source</Label>
                                    <Badge variant="outline" className="text-[10px] capitalize">{lead.source?.replace('_', ' ') || "Referral"}</Badge>
                                </div>
                                <div className="pt-4 border-t space-y-1">
                                    <Label className="text-[10px] text-slate-400">Assigned Notes</Label>
                                    <p className="text-xs text-slate-500 italic leading-relaxed">{lead.notes || "No special instructions provided."}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}

function LeadStat({ label, value, icon, color }: { label: string, value: string, icon: any, color: string }) {
    return (
        <div className="bg-card p-4 rounded-2xl border border-white/5 shadow-sm transition-transform hover:scale-[1.02]">
            <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${color}`}>{icon}</div>
                <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-tight">{label}</p>
                    <p className="text-sm font-black truncate">{value}</p>
                </div>
            </div>
        </div>
    );
}

function CheckSquare({ className }: { className?: string }) {
    return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="18" x="3" y="3" rx="2" /><path d="m9 12 2 2 4-4" /></svg>;
}
