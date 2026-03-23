"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Lead, CallLog, Task } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Input, Select, Textarea } from "@/components/ui/core";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Phone, Mail, Calendar, MapPin, DollarSign, Target, Plus, CheckCircle2, AlertCircle, XCircle, ArrowRightCircle, Clock, Trash, Loader2, MessageCircle, MoreVertical, Edit2, Check, X, Home } from "lucide-react";

export default function LeadDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [lead, setLead] = useState<Lead | null>(null);
    const [callLogs, setCallLogs] = useState<CallLog[]>([]);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    // Call log form
    const [showLogForm, setShowLogForm] = useState(false);
    const [newLog, setNewLog] = useState({ summary: "", next_step: "", follow_up_date: "" });

    // Task form
    const [showTaskForm, setShowTaskForm] = useState(false);
    const [newTask, setNewTask] = useState({ title: "", dueDate: "" });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [leadRes, logsRes, tasksRes] = await Promise.all([
                    fetch(`/api/leads/${id}`),
                    fetch(`/api/call-logs?leadId=${id}`),
                    fetch(`/api/tasks?entityId=${id}&entityType=lead`)
                ]);
                const leadData = await leadRes.json();
                setLead(leadData);
                setCallLogs(await logsRes.json());
                setTasks(await tasksRes.json());
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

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
                setIsEditing(false);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsUpdating(false);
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
        <div className="space-y-8 max-w-6xl mx-auto pb-32">
            {/* Header & Status Workflow */}
            <div className="flex flex-col gap-6">
                <div className="flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-3">
                            {isEditing ? (
                                <Input
                                    value={lead.name}
                                    onChange={(e) => setLead({ ...lead, name: e.target.value })}
                                    className="text-4xl font-extrabold h-14 w-[400px]"
                                />
                            ) : (
                                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">{lead.name}</h1>
                            )}
                            <Button variant="ghost" size="icon" onClick={() => (isEditing ? updateLead(lead) : setIsEditing(true))}>
                                {isEditing ? <Check className="w-5 h-5 text-green-600" /> : <Edit2 className="w-4 h-4 text-slate-400" />}
                            </Button>
                            {isEditing && (
                                <Button variant="ghost" size="icon" onClick={() => setIsEditing(false)}>
                                    <X className="w-5 h-5 text-red-600" />
                                </Button>
                            )}
                        </div>
                        <p className="text-slate-500 mt-1 flex items-center gap-2">
                            <Phone className="w-4 h-4" /> {lead.phone} • Lead ID: {lead.id}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Button size="lg" className="bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20" asChild>
                            <a href={`/site-visit/new?leadId=${lead.id}`}>Start Site Visit</a>
                        </Button>
                        <Button size="lg" variant="outline" className="border-green-600 text-green-600 hover:bg-green-50">
                            Convert to Project
                        </Button>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-4">Pipeline Status</p>
                    <div className="flex gap-2">
                        {["new", "contacted", "qualified", "converted", "lost"].map((s) => (
                            <button
                                key={s}
                                onClick={() => updateLead({ status: s as any })}
                                className={`flex-1 py-3 rounded-xl text-xs font-bold transition-all ${lead.status === s
                                    ? "bg-primary text-white shadow-lg shadow-primary/20"
                                    : "bg-slate-50 text-slate-400 hover:bg-slate-100"
                                    }`}
                            >
                                {s.toUpperCase()}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Quick Stats */}
                    <div className="grid grid-cols-3 gap-4">
                        <LeadStat label="Budget" value={lead.budget_range || "N/A"} icon={<DollarSign className="w-4 h-4" />} color="bg-orange-50 text-orange-600" />
                        <LeadStat label="Property" value={`${lead.bhk || "-"} BHK ${lead.property_type || ""}`} icon={<Home className="w-4 h-4" />} color="bg-blue-50 text-blue-600" />
                        <LeadStat label="Location" value={lead.location || "N/A"} icon={<MapPin className="w-4 h-4" />} color="bg-green-50 text-green-600" />
                    </div>

                    {/* Call Logs */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between border-b px-6 py-4 bg-slate-50/50">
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
                                <div className="p-6 bg-slate-50 border-b space-y-4 transition-all animate-in slide-in-from-top duration-300">
                                    <div className="grid grid-cols-2 gap-4">
                                        <Input placeholder="Call Summary..." value={newLog.summary} onChange={(e) => setNewLog({ ...newLog, summary: e.target.value })} />
                                        <Input placeholder="Next Step..." value={newLog.next_step} onChange={(e) => setNewLog({ ...newLog, next_step: e.target.value })} />
                                    </div>
                                    <div className="flex gap-4 items-end">
                                        <div className="flex-1 space-y-2">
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
                                    <div key={log.id} className="p-6 hover:bg-slate-50/50 transition-colors group">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{new Date(log.date).toLocaleString()}</span>
                                            <Badge variant="outline" className="text-[10px] bg-white">Interaction Log</Badge>
                                        </div>
                                        <p className="text-slate-800 font-medium leading-relaxed mb-4">{log.summary}</p>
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
                </div>

                {/* Sidebar */}
                <div className="space-y-8">
                    {/* Actionable Tasks */}
                    <Card className="border-primary/20 bg-primary/5">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-md flex items-center gap-2">
                                <CheckSquare className="w-4 h-4" /> Next Steps
                            </CardTitle>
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

                            <div className="space-y-2">
                                {tasks.map((task) => (
                                    <div key={task.id} className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-100 group">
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
                        <CardHeader className="pb-2"><CardTitle className="text-sm font-bold uppercase text-slate-400">Context</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-1">
                                <Label className="text-[10px] text-slate-400">Email Address</Label>
                                <p className="text-sm font-medium text-slate-800 truncate">{lead.email || "No email linked"}</p>
                            </div>
                            <div className="space-y-1">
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
    );
}

function LeadStat({ label, value, icon, color }: { label: string, value: string, icon: any, color: string }) {
    return (
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm transition-transform hover:scale-[1.02]">
            <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${color}`}>{icon}</div>
                <div className="min-w-0">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{label}</p>
                    <p className="text-sm font-black text-slate-900 truncate">{value}</p>
                </div>
            </div>
        </div>
    );
}

function CheckSquare({ className }: { className?: string }) {
    return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="18" height="18" x="3" y="3" rx="2" /><path d="m9 12 2 2 4-4" /></svg>;
}
