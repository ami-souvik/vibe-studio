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
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { LeadDialog } from "@/components/leads/lead-dialog";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { toast } from "sonner";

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

    // Call log form
    const [showLogForm, setShowLogForm] = useState(false);
    const [newLog, setNewLog] = useState({ summary: "", next_step: "", follow_up_date: "" });

    // Task form
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [newTask, setNewTask] = useState({ title: "", dueDate: "", taskType: "Follow-up" as Task["taskType"] });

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

    const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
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
        setIsEditDialogOpen(true);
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
                setNewTask({ title: "", dueDate: "", taskType: "Follow-up" });
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsUpdating(false);
        }
    };

    const toggleTaskStatus = async (task: Task) => {
        const nextStatus = task.status === 'done' ? 'open' : 'done';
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
    const deleteTask = async (taskId: string) => {
        if (!confirm("Are you sure you want to permanently delete this task?")) return;
        try {
            const res = await fetch(`/api/tasks/${taskId}?parentPK=${encodeURIComponent(`LEAD#${id}`)}`, {
                method: "DELETE",
            });
            if (res.ok) {
                setTasks(tasks.filter(t => t.id !== taskId));
                toast.success("Task purged");
            }
        } catch (e) {
            console.error(e);
            toast.error("Internal delete error");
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
            <LeadDialog
                open={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                lead={lead}
                onSuccess={(updated) => setLead(updated)}
                onDelete={deleteLead}
            />
            {lead && (
                <ProjectDialog
                    open={isProjectDialogOpen}
                    onOpenChange={setIsProjectDialogOpen}
                    lead={lead}
                    siteVisitId={siteVisits.length > 0 ? siteVisits[0].id : null}
                />
            )}
            <div className="space-y-4 max-w-6xl mx-auto">
                <PageHeader
                    title={lead.name}
                    description={`Lead status: ${lead.status.toUpperCase()} • Recorded on ${new Date(lead.createdAt || "").toLocaleDateString()}`}
                    actions={
                        <div className="flex gap-3">
                            <Button variant="outline" onClick={handleEditClick}>
                                <Edit2 className="w-4 h-4 mr-2" /> Edit
                            </Button>
                            <Button variant="destructive" onClick={deleteLead}>
                                <Trash className="w-4 h-4 mr-2" /> Delete
                            </Button>
                            {lead.status !== "converted" && (
                                <Button
                                    onClick={() => setIsProjectDialogOpen(true)}
                                    disabled={isUpdating}
                                    className="bg-slate-900 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]"
                                >
                                    Convert to Project
                                </Button>
                            )}
                        </div>
                    }
                >
                    <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500 border-t border-slate-100 pt-4">
                        <div className="flex items-center gap-2">
                            <Phone className="w-4 h-4" />
                            <span className="font-medium">{lead.phone}</span>
                        </div>
                        {lead.email && (
                            <div className="flex items-center gap-2">
                                <Mail className="w-4 h-4" />
                                <span className="font-medium">{lead.email}</span>
                            </div>
                        )}
                        <div className="flex items-center gap-2">
                            <Badge variant="outline" className="rounded-none border-slate-900 bg-white text-[10px] font-black uppercase tracking-widest">{lead.source?.replace('_', ' ')}</Badge>
                        </div>
                    </div>
                </PageHeader>

                {/* Status Workflow */}
                <div className="bg-white p-6 rounded-none border border-slate-200">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">Lead Status Workflow</p>
                    <div className="flex gap-3">
                        {lead.status === "new" && (
                            <Button onClick={() => updateLead({ status: "contacted" })} className="flex-1">
                                Mark as Contacted
                            </Button>
                        )}
                        {lead.status === "contacted" && (
                            <Button onClick={() => updateLead({ status: "qualified" })} className="flex-1">
                                Mark as Qualified
                            </Button>
                        )}
                        {lead.status === "qualified" && (
                            <Button onClick={() => updateLead({ status: "converted" })} className="flex-1">
                                Mark as Converted
                            </Button>
                        )}
                        {lead.status !== "lost" && lead.status !== "converted" && (
                            <Button
                                variant="outline"
                                onClick={() => updateLead({ status: "lost" })}
                                className={cn("text-slate-400 hover:text-red-500", ["new", "contacted", "qualified"].includes(lead.status) ? "w-1/3" : "flex-1")}
                            >
                                Mark as Lost
                            </Button>
                        )}
                        {lead.status === "converted" && (
                            <div className="flex-1 h-11 flex items-center justify-center rounded-none bg-slate-50 text-slate-800 font-bold border border-slate-200 uppercase tracking-widest text-xs">
                                <Check className="w-4 h-4 mr-2" /> Lead Converted
                            </div>
                        )}
                        {lead.status === "lost" && (
                            <div className="flex-1 h-11 flex items-center justify-center rounded-none bg-slate-50 text-slate-400 font-bold border border-slate-200 italic font-serif uppercase tracking-widest text-xs">
                                <XCircle className="w-4 h-4 mr-2" /> Lead Closed (Lost)
                            </div>
                        )}
                    </div>
                </div>


                <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
                    <div className="lg:col-span-2 space-y-4">
                        {/* Interaction Timeline */}
                        <Card className="rounded-none border-slate-200 bg-white shadow-none">
                            <CardHeader className="flex flex-row items-center justify-between border-b px-8 py-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-none bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400"><MessageCircle className="w-5 h-5" /></div>
                                    <div>
                                        <CardTitle className="text-xl font-bold font-serif">Interaction Timeline</CardTitle>
                                        <CardDescription className="text-xs uppercase tracking-widest font-bold">Sequence of communications</CardDescription>
                                    </div>
                                </div>
                                <Button variant="outline" size="sm" onClick={() => setShowLogForm(!showLogForm)}>{showLogForm ? "Cancel" : "Add Follow-up"}</Button>
                            </CardHeader>
                            <CardContent className="p-0">
                                {showLogForm && (
                                    <div className="p-4 border-b border-slate-100 space-y-4 bg-slate-50/30">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1">
                                                <Label className="text-[10px] uppercase font-bold text-slate-400">Interaction Summary</Label>
                                                <Input className="rounded-none border-slate-200 bg-white" placeholder="What was discussed?" value={newLog.summary} onChange={(e) => setNewLog({ ...newLog, summary: e.target.value })} />
                                            </div>
                                            <div className="space-y-1">
                                                <Label className="text-[10px] uppercase font-bold text-slate-400">Agreed Next Step</Label>
                                                <Input className="rounded-none border-slate-200 bg-white" placeholder="What happens next?" value={newLog.next_step} onChange={(e) => setNewLog({ ...newLog, next_step: e.target.value })} />
                                            </div>
                                        </div>
                                        <div className="flex gap-4 items-end">
                                            <div className="flex-1 space-y-1">
                                                <Label className="text-[10px] uppercase font-bold text-slate-400">Follow-up Date</Label>
                                                <Input type="date" className="rounded-none border-slate-200 bg-white" value={newLog.follow_up_date} onChange={(e) => setNewLog({ ...newLog, follow_up_date: e.target.value })} />
                                            </div>
                                            <Button onClick={addCallLog} disabled={isUpdating}>Save Log</Button>
                                        </div>
                                    </div>
                                )}
                                <div className="divide-y divide-slate-100">
                                    {callLogs.length === 0 && <div className="p-12 text-center text-slate-400 serif-italic">No interactions recorded yet.</div>}
                                    {callLogs.map((log) => (
                                        <div key={log.id} className="p-8 hover:bg-slate-50/50 transition-colors">
                                            <div className="flex justify-between items-start mb-4">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(log.date).toLocaleDateString()} at {new Date(log.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                <Badge variant="outline" className="rounded-none text-[8px] bg-slate-50 font-bold uppercase tracking-tighter">Verified Log</Badge>
                                            </div>
                                            <p className="font-serif text-lg leading-relaxed text-slate-800 mb-6">{log.summary}</p>
                                            <div className="flex flex-wrap items-center gap-6">
                                                <div className="flex flex-col gap-1">
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Next Action</span>
                                                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 bg-slate-100/50 px-3 py-1.5 border-l-2 border-slate-900">
                                                        <ArrowRightCircle className="w-4 h-4 text-slate-400" />
                                                        {log.next_step}
                                                    </div>
                                                </div>
                                                {log.follow_up_date && (
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Scheduled For</span>
                                                        <div className="flex items-center gap-2 text-sm font-medium text-slate-600 bg-slate-50 px-3 py-1.5 border border-slate-100">
                                                            <Calendar className="w-4 h-4 text-slate-300" />
                                                            {new Date(log.follow_up_date).toLocaleDateString()}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Site Visits Section */}
                        <Card className="rounded-none border-slate-200 bg-white shadow-none">
                            <CardHeader className="flex flex-row items-center justify-between border-b px-8 py-6">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-none bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400"><ClipboardList className="w-5 h-5" /></div>
                                    <div>
                                        <CardTitle className="text-xl font-bold font-serif">Site Visits</CardTitle>
                                        <CardDescription className="text-xs uppercase tracking-widest font-bold">Physical inspection logs & measurements</CardDescription>
                                    </div>
                                </div>
                                <Button variant="outline" size="sm" asChild>
                                    <a href={`/site-visit/new?leadId=${lead.id}`}>Start New Visit</a>
                                </Button>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="divide-y divide-slate-100">
                                    {siteVisits.length === 0 && <div className="p-12 text-center text-slate-400 serif-italic">No site visits recorded yet.</div>}
                                    {siteVisits.map((visit) => (
                                        <div key={visit.id} className="p-8 hover:bg-slate-50 transition-colors group">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(visit.createdAt).toLocaleString()}</span>
                                                    <h3 className="text-lg font-bold mt-2 font-serif capitalize">{visit.propertyInfo.type} - {visit.propertyInfo.bhk} BHK</h3>
                                                    <p className="text-sm text-slate-500 flex items-center gap-1 mt-1"><MapPin className="w-4 h-4" /> {visit.propertyInfo.location}</p>
                                                </div>
                                                <div className="flex gap-2">
                                                    <Badge variant="outline" className="rounded-none text-[10px] bg-slate-50 uppercase tracking-tighter">Draft</Badge>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-none" asChild>
                                                        <a href={`/site-visit/${visit.id}`}><Eye className="w-4 h-4" /></a>
                                                    </Button>
                                                </div>
                                            </div>
                                            {visit.notes && <p className="text-sm text-slate-600 leading-relaxed italic border-l-2 border-slate-100 pl-4 py-1">"{visit.notes}"</p>}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-8">
                        {/* Actionable Tasks */}
                        <Card className="rounded-none border-slate-200 bg-white shadow-none">
                            <CardHeader className="flex flex-row items-center justify-between border-b px-6 py-4 bg-slate-50/50">
                                <div className="flex items-center gap-2">
                                    <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">Next Actions</h3>
                                    <Badge variant="outline" className="h-4 text-[8px] rounded-none px-1 border-slate-900/10 text-slate-400">
                                        {tasks.filter(t => t.status !== 'done').length} Pending
                                    </Badge>
                                </div>
                                <Button variant="ghost" size="icon-sm" className="hover:bg-slate-900 hover:text-white transition-all" onClick={() => setShowTaskForm(!showTaskForm)}>
                                    <Plus className={cn("w-4 h-4 transition-transform", showTaskForm && "rotate-45")} />
                                </Button>
                            </CardHeader>
                            <CardContent className="p-0">
                                {showTaskForm && (
                                    <div className="p-5 border-b border-slate-200 space-y-4 bg-slate-50/20 animate-in fade-in slide-in-from-top-2 duration-300">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-1.5">
                                                <Label className="text-[9px] uppercase font-black tracking-widest text-slate-400">Task Type</Label>
                                                <Select
                                                    value={newTask.taskType}
                                                    onChange={(e: any) => setNewTask({ ...newTask, taskType: e.target.value })}
                                                    className="rounded-none border-slate-200 text-xs h-9 font-bold bg-white"
                                                >
                                                    <option value="Follow-up">Customer Follow-up</option>
                                                    <option value="Negotiation">Negotiation</option>
                                                    <option value="Quotation">Quotation Draft</option>
                                                    <option value="Site Visit">Site Visit</option>
                                                    <option value="Design">Design Review</option>
                                                    <option value="Other">Other</option>
                                                </Select>
                                            </div>
                                            <div className="space-y-1.5">
                                                <Label className="text-[9px] uppercase font-black tracking-widest text-slate-400">Due Date</Label>
                                                <Input type="date" value={newTask.dueDate} onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })} className="text-xs h-9 rounded-none border-slate-200 font-bold bg-white" />
                                            </div>
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-[9px] uppercase font-black tracking-widest text-slate-400">Objective</Label>
                                            <Input placeholder="What needs to be done?" value={newTask.title} onChange={(e) => setNewTask({ ...newTask, title: e.target.value })} className="text-sm rounded-none border-slate-200 h-10 font-medium" />
                                        </div>
                                        <Button size="sm" className="w-full h-10 rounded-none bg-slate-900" onClick={addTask} disabled={isUpdating}>
                                            Commit to Pipeline
                                        </Button>
                                    </div>
                                )}

                                <div className="divide-y divide-slate-100">
                                    {tasks.map((task) => (
                                        <div key={task.id} className={cn(
                                            "flex items-center justify-between p-4 group hover:bg-slate-50/80 transition-all border-l-4",
                                            task.status === 'done' ? "border-green-500/30" :
                                                task.status === 'in_progress' ? "border-blue-500" : "border-slate-200"
                                        )}>
                                            <div className="flex items-start gap-4 overflow-hidden">
                                                <button
                                                    onClick={() => toggleTaskStatus(task)}
                                                    className={cn(
                                                        "w-5 h-5 mt-0.5 rounded-none border-2 flex items-center justify-center shrink-0 transition-all",
                                                        task.status === 'done'
                                                            ? "bg-green-500 border-green-500 text-white shadow-[2px_2px_0px_0px_rgba(0,0,0,0.05)]"
                                                            : "border-slate-300 hover:border-slate-900"
                                                    )}
                                                >
                                                    {task.status === 'done' && <Check className="w-3.5 h-3.5" />}
                                                </button>
                                                <div className="flex flex-col min-w-0 pr-4">
                                                    <div className="flex items-center gap-2 flex-wrap">
                                                        <span className={cn(
                                                            "text-sm font-bold truncate transition-all",
                                                            task.status === 'done' ? "line-through text-slate-300" : "text-slate-900"
                                                        )}>
                                                            {task.title}
                                                        </span>
                                                        <Badge variant="outline" className="text-[7px] uppercase px-1 h-3.5 rounded-none border-slate-200 text-slate-400 font-black tracking-tighter shrink-0 bg-white">
                                                            {task.taskType || "TASK"}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <Clock className={cn("w-3 h-3", new Date(task.dueDate) < new Date() && task.status !== 'done' ? "text-red-500" : "text-slate-300")} />
                                                        <span className={cn(
                                                            "text-[9px] font-bold uppercase tracking-widest",
                                                            new Date(task.dueDate) < new Date() && task.status !== 'done' ? "text-red-500" : "text-slate-400"
                                                        )}>
                                                            {new Date(task.dueDate).toLocaleDateString()}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <Button
                                                variant="ghost"
                                                size="icon-sm"
                                                className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-300 hover:text-red-600 hover:bg-red-50"
                                                onClick={() => deleteTask(task.id)}
                                            >
                                                <Trash className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    ))}
                                    {tasks.length === 0 && (
                                        <div className="p-12 text-center bg-slate-50/30">
                                            <ClipboardList className="w-8 h-8 text-slate-200 mx-auto mb-3" />
                                            <p className="text-[10px] uppercase font-black tracking-widest text-slate-300">No active operations</p>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Contact Card */}
                        <Card className="rounded-none border-slate-200 bg-white shadow-none">
                            <CardHeader className="border-b px-6 py-4">
                                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Lead Context</p>
                            </CardHeader>
                            <CardContent className="p-6 space-y-6">
                                <div className="space-y-1">
                                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Email Address</Label>
                                    <p className="text-sm font-bold text-slate-900 border-b border-slate-50 pb-2 truncate">{lead.email || "No email available"}</p>
                                </div>
                                <div className="space-y-1">
                                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Lead Origin</Label>
                                    <div className="flex">
                                        <Badge variant="outline" className="rounded-none text-[10px] font-bold uppercase tracking-widest bg-slate-50">{lead.source?.replace('_', ' ') || "Referral"}</Badge>
                                    </div>
                                </div>
                                <div className="space-y-2 pt-4 border-t border-slate-100">
                                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Notes & Context</Label>
                                    <p className="text-sm text-slate-600 font-serif leading-relaxed italic border-l-2 border-slate-100 pl-4">{lead.notes || "No special instructions provided for this lead."}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
}

function LeadStat({ label, value, icon, isMiddle }: { label: string, value: string, icon: any, isMiddle?: boolean }) {
    return (
        <div className={`p-6 flex flex-col gap-3 ${isMiddle ? 'border-x border-slate-100' : ''}`}>
            <div className="flex items-center justify-between text-slate-400">
                <span className="text-[10px] font-bold uppercase tracking-widest leading-none">{label}</span>
                <div className="text-slate-300">{icon}</div>
            </div>
            <p className="text-lg font-bold font-serif text-slate-900 truncate">{value}</p>
        </div>
    );
}

function CheckSquare({ className }: { className?: string }) {
    return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="18" x="3" y="3" rx="2" /><path d="m9 12 2 2 4-4" /></svg>;
}
