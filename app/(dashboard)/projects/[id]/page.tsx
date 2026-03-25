"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Project, Task, TaskStatus } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Input, Select } from "@/components/ui/core";
import { Badge } from "@/components/ui/badge";
import { User, Calendar, CheckCircle, Clock, Plus, LayoutList, ChevronDown, ChevronRight, CheckSquare, Square, MoreVertical, MessageSquare, DollarSign, FileText, CreditCard } from "lucide-react";
import Link from "next/link";

export default function ProjectDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [project, setProject] = useState<Project | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [quotations, setQuotations] = useState<any[]>([]);
    const [payments, setPayments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProjectData = async () => {
            try {
                const [projRes, tasksRes, quoteRes, payRes] = await Promise.all([
                    fetch(`/api/projects/${id}`),
                    fetch(`/api/tasks?entityId=${id}&entityType=project`),
                    fetch(`/api/quotation?projectId=${id}`),
                    fetch(`/api/payments?projectId=${id}`)
                ]);
                const projectData = await projRes.json();
                const tasksData = await tasksRes.json();
                const quoteData = await quoteRes.json();
                const payData = await payRes.json();
                setProject(projectData);
                setTasks(Array.isArray(tasksData) ? tasksData : []);
                setQuotations(quoteData);
                setPayments(payData);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchProjectData();
    }, [id]);

    const updateSubtaskStatus = async (taskId: string, subtaskId: string, status: TaskStatus) => {
        // Optimistic UI
        setTasks(prev => prev.map(t => {
            if (t.id === taskId && t.subtasks) {
                return {
                    ...t,
                    subtasks: t.subtasks.map(s => s.id === subtaskId ? { ...s, status } : s)
                };
            }
            return t;
        }));

        // In actual production, we'd hit a PATCH api/tasks/[id] endpoint here.
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin h-8 w-8 border-b-2 border-primary rounded-full"></div>
        </div>
    );

    if (!project) return <div>Project not found.</div>;

    const totalSubtasks = tasks.reduce((acc, t) => acc + (t.subtasks?.length || 0), 0);
    const completedSubtasks = tasks.reduce((acc, t) => acc + (t.subtasks?.filter(s => s.status === 'done').length || 0), 0);
    const progressPercent = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

    return (
        <div className="max-w-6xl mx-auto space-y-4 pb-20">
            <div className="flex justify-between items-start">
                <div className="flex flex-col gap-2">
                    <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">{project.name}</h1>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" asChild><Link href={`/payments/new?projectId=${project.id}`}>Record Payment</Link></Button>
                    <Button asChild><Link href={`/quotation/new?projectId=${project.id}`}>New Quotation</Link></Button>
                </div>
            </div>
            <div className="grid grid-cols-2 items-center gap-4 text-slate-500">
                <div className="flex items-center gap-1"><User className="w-4 h-4" /> <span>Hitesh Gupta (Supervisor)</span></div>
                <div className="flex items-center gap-1"><Calendar className="w-4 h-4" /> <span>Started {new Date(project.createdAt).toLocaleDateString()}</span></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <MetricCard label="Progress" value={`${progressPercent}%`} icon={<LayoutList className="w-4 h-4" />} color="text-primary" />
                <MetricCard label="Project Value" value={`Rs. ${quotations[0]?.finalPrice?.toLocaleString() || "0"}`} icon={<DollarSign className="w-4 h-4" />} color="text-slate-900" />
                <MetricCard label="Open Tasks" value={tasks.length.toString()} icon={<CheckSquare className="w-4 h-4" />} />
                <MetricCard label="Days Running" value="45" icon={<Clock className="w-4 h-4" />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 mt-12">
                <div className="lg:col-span-2 space-y-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-2xl font-bold">Execution Board</h2>
                        <Button size="sm"><Plus className="w-4 h-4 mr-2" /> New Task</Button>
                    </div>

                    <div className="space-y-4">
                        {tasks.length === 0 && (
                            <Card className="p-12 border-dashed flex flex-col items-center gap-4 bg-slate-50/50">
                                <LayoutList className="w-12 h-12 text-slate-300" />
                                <p className="text-slate-500 font-medium">Break down your project into rooms and execution tasks.</p>
                                <Button variant="outline">Get Started with Task Templates</Button>
                            </Card>
                        )}
                        {tasks.map((task, i) => (
                            <Card key={task.id} className="overflow-hidden">
                                <CardHeader className="bg-slate-50/50 py-3 px-5 flex flex-row items-center justify-between border-b">
                                    <div className="flex flex-col">
                                        <CardTitle className="text-sm font-bold uppercase tracking-tight text-slate-700">{task.title}</CardTitle>
                                        <CardDescription className="text-xs">Due {new Date(task.dueDate).toLocaleDateString()}</CardDescription>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Badge variant={task.status === 'done' ? 'default' : 'secondary'}>{task.status}</Badge>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-900 transition-colors"><MoreVertical className="w-4 h-4" /></Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <ul className="divide-y">
                                        {task.subtasks?.map((sub, j) => (
                                            <li key={sub.id} className="group flex items-center justify-between px-6 py-4 hover:bg-slate-50/80 transition-all">
                                                <div className="flex items-center gap-4">
                                                    <div onClick={() => updateSubtaskStatus(task.id, sub.id, sub.status === 'done' ? 'open' : 'done')} className="cursor-pointer transition-transform active:scale-95">
                                                        {sub.status === 'done' ? (
                                                            <CheckCircle className="w-5 h-5 text-green-500 drop-shadow-sm" />
                                                        ) : (
                                                            <Square className="w-5 h-5 text-slate-300 hover:text-primary transition-colors" />
                                                        )}
                                                    </div>
                                                    <span className={`text-sm font-medium ${sub.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-700'}`}>{sub.title}</span>
                                                </div>
                                                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button variant="ghost" size="sm" className="h-8 text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">Log Note</Button>
                                                    <Button variant="ghost" size="sm" className="h-8 text-slate-400"><Plus className="w-3 h-3" /></Button>
                                                </div>
                                            </li>
                                        ))}
                                        <li className="px-6 py-3 bg-slate-50/30">
                                            <button className="text-xs font-bold text-primary flex items-center gap-1 hover:underline"><Plus className="w-3 h-3" /> Add Step</button>
                                        </li>
                                    </ul>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </div>

                <div className="space-y-4">
                    <Card className="border-primary/10 bg-gradient-to-br from-primary/5 to-white">
                        <CardHeader><CardTitle className="text-lg">Project Health</CardTitle></CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <div className="flex justify-between text-xs font-bold uppercase tracking-tight text-slate-400">
                                    <span>Total Completion</span>
                                    <span>{progressPercent}%</span>
                                </div>
                                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-100 shadow-inner">
                                    <div className="h-full bg-primary transition-all duration-700 ease-out shadow-lg" style={{ width: `${progressPercent}%` }}></div>
                                </div>
                            </div>

                            <div className="pt-4 border-t space-y-4">
                                <ProjectUpdateItem title="Living Room Cutting Completed" user="Ravi S." time="2h ago" />
                                <ProjectUpdateItem title="Kitchen Material Delivered" user="Priya D." time="5h ago" />
                                <ProjectUpdateItem title="Installation for Master Bed started" user="Hitesh G." time="Yesterday" />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-none border-slate-200">
                        <CardHeader className="bg-slate-50 border-b">
                            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                                <CreditCard className="w-4 h-4" /> Recent Payments
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="divide-y divide-slate-100">
                                {payments.length === 0 && <div className="p-8 text-center text-slate-400 italic text-xs">No payments recorded.</div>}
                                {payments.map(p => (
                                    <div key={p.id} className="p-4 flex justify-between items-center bg-white group hover:bg-slate-50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-none bg-green-50 border border-green-200 flex items-center justify-center text-green-600"><DollarSign className="w-4 h-4" /></div>
                                            <div>
                                                <p className="text-xs font-bold">{p.milestone} Milestone</p>
                                                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Amt: Rs. {p.amount?.toLocaleString()} • {p.status}</p>
                                            </div>
                                        </div>
                                        <Badge className="bg-slate-100 text-slate-400 text-[8px] border-none">REF-{p.id.slice(-4).toUpperCase()}</Badge>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="rounded-none border-slate-200">
                        <CardHeader className="bg-slate-50 border-b">
                            <CardTitle className="text-sm font-bold uppercase tracking-widest flex items-center gap-2">
                                <FileText className="w-4 h-4" /> Project Documents
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="divide-y divide-slate-100">
                                {quotations.length === 0 && <div className="p-8 text-center text-slate-400 italic text-xs">No documents available yet.</div>}
                                {quotations.map(q => (
                                    <div key={q.id} className="p-4 flex justify-between items-center group hover:bg-slate-50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-none bg-white border flex items-center justify-center text-slate-400"><FileText className="w-4 h-4" /></div>
                                            <div>
                                                <p className="text-xs font-bold">Estimation v{q.version}</p>
                                                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Value: Rs. {q.finalPrice?.toLocaleString()}</p>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="sm" className="h-8 text-[10px] uppercase font-bold tracking-widest text-slate-300 group-hover:text-primary" asChild>
                                            <a href={`/quotation/${q.id}`}>View</a>
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

function MetricCard({ label, value, icon, color }: { label: string, value: string, icon: any, color?: string }) {
    return (
        <Card className="py-2 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl border-r flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors">
                    {icon}
                </div>
                <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
                    <p className={`text-xl font-black ${color || 'text-slate-900'}`}>{value}</p>
                </div>
            </div>
        </Card>
    );
}

function ProjectUpdateItem({ title, user, time }: { title: string, user: string, time: string }) {
    return (
        <div className="flex gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 ring-4 ring-primary/10 shrink-0"></div>
            <div className="space-y-0.5">
                <p className="text-xs font-bold text-slate-800 leading-tight">{title}</p>
                <p className="text-[10px] text-slate-400">{user} • {time}</p>
            </div>
        </div>
    );
}
