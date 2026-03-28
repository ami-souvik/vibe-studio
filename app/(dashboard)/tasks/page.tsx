"use client";

import { useEffect, useState } from "react";
import { Task, Lead, Project } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Input, Select } from "@/components/ui/core";
import { Badge } from "@/components/ui/badge";
import {
    ClipboardList,
    Calendar,
    CheckCircle2,
    Clock,
    AlertCircle,
    Search,
    Filter,
    ChevronLeft,
    ChevronRight,
    User,
    Briefcase,
    LayoutGrid,
    List,
    Trash,
    MoreVertical,
    Check
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function TasksPage() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [leads, setLeads] = useState<Record<string, Lead>>({});
    const [projects, setProjects] = useState<Record<string, Project>>({});
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>("all");
    const [view, setView] = useState<"list" | "kanban">("kanban");
    const [currentDate, setCurrentDate] = useState(new Date());
    const router = useRouter();

    const getWeekRange = (date: Date) => {
        const start = new Date(date);
        const day = start.getDay();
        const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Monday
        start.setDate(diff);
        start.setHours(0, 0, 0, 0);

        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        end.setHours(23, 59, 59, 999);

        return { start, end };
    };

    const weekRange = getWeekRange(currentDate);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [tasksRes, leadsRes, projectsRes] = await Promise.all([
                    fetch("/api/tasks"),
                    fetch("/api/leads"),
                    fetch("/api/projects")
                ]);

                const tasksData = await tasksRes.json();
                const leadsData = await leadsRes.json();
                const projectsData = await projectsRes.json();

                const leadMap: Record<string, Lead> = {};
                leadsData.forEach((l: Lead) => leadMap[l.id] = l);

                const projectMap: Record<string, Project> = {};
                projectsData.forEach((p: Project) => projectMap[p.id] = p);

                setTasks(tasksData);
                setLeads(leadMap);
                setProjects(projectMap);
            } catch (e) {
                console.error("Fetch tasks page error:", e);
                toast.error("Failed to load operations board");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const updateTaskStatus = async (task: Task, nextStatus: Task["status"]) => {
        try {
            const res = await fetch(`/api/tasks/${task.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    status: nextStatus,
                    entityId: task.entityId,
                    entityType: task.entityType
                })
            });

            if (res.ok) {
                setTasks(tasks.map(t => t.id === task.id ? { ...t, status: nextStatus } : t));
                toast.success(`Task moved to ${nextStatus.replace('_', ' ')}`);
            }
        } catch (e) {
            console.error(e);
            toast.error("Status update failure");
        }
    };

    const handleDelete = async (task: Task) => {
        if (!confirm("Are you sure you want to delete this task?")) return;

        try {
            const parentPK = encodeURIComponent(task.entityType === 'project' ? `PROJECT#${task.entityId}` : `LEAD#${task.entityId}`);
            const res = await fetch(`/api/tasks/${task.id}?parentPK=${parentPK}`, {
                method: "DELETE"
            });

            if (res.ok) {
                setTasks(tasks.filter(t => t.id !== task.id));
                toast.success("Task deleted");
            }
        } catch (e) {
            console.error(e);
            toast.error("Deletion failure");
        }
    };

    const getFilteredTasks = (statusFilter?: string) => {
        return tasks.filter(t => {
            const matchStatus = !statusFilter || t.status === statusFilter;

            // Weekly Filtering
            const taskDate = new Date(t.dueDate);
            const inRange = taskDate >= weekRange.start && taskDate <= weekRange.end;

            return matchStatus && inRange;
        }).sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    };

    const currentWeekTasks = tasks.filter(t => {
        const taskDate = new Date(t.dueDate);
        return taskDate >= weekRange.start && taskDate <= weekRange.end;
    });

    const changeWeek = (direction: number) => {
        const next = new Date(currentDate);
        next.setDate(currentDate.getDate() + (direction * 7));
        setCurrentDate(next);
    };

    const getEntityName = (task: Task) => {
        if (task.entityType === 'lead') return leads[task.entityId]?.name || "Unlinked Lead";
        return projects[task.entityId]?.name || "Unlinked Project";
    };

    return (
        <div className="space-y-6">
            <PageHeader
                title="Operation Board"
                description="Monitor critical path tasks and team deliverables."
                actions={
                    <div className="flex bg-slate-100 p-1 border border-slate-200">
                        <button
                            onClick={() => setView('kanban')}
                            className={cn(
                                "p-2 transition-all",
                                view === 'kanban' ? "bg-white text-primary shadow-sm" : "text-slate-400 hover:text-slate-600"
                            )}
                            title="Kanban View"
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setView('list')}
                            className={cn(
                                "p-2 transition-all",
                                view === 'list' ? "bg-white text-primary shadow-sm" : "text-slate-400 hover:text-slate-600"
                            )}
                            title="List View"
                        >
                            <List className="w-4 h-4" />
                        </button>
                    </div>
                }
            >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-6">
                    <div className="flex items-center gap-4 bg-white border-2 border-slate-900 p-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)]">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400" onClick={() => changeWeek(-1)}>
                            <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <div className="text-center min-w-[200px]">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Schedule Scope</p>
                            <p className="text-sm font-bold text-slate-900">
                                {weekRange.start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {weekRange.end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400" onClick={() => changeWeek(1)}>
                            <ChevronRight className="w-4 h-4" />
                        </Button>
                    </div>

                    <div className="flex gap-6">
                        <div className="flex flex-col items-end">
                            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Weekly Throughput</span>
                            <div className="flex items-center gap-2">
                                <span className="text-2xl font-black text-slate-900">{currentWeekTasks.length}</span>
                                <Badge variant="outline" className="border-slate-900/10 text-[8px] px-1 py-0">Items</Badge>
                            </div>
                        </div>
                        <div className="flex flex-col items-end">
                            <span className="text-[9px] font-bold uppercase tracking-widest text-slate-400">Pipeline Total</span>
                            <div className="flex items-center gap-2">
                                <span className="text-2xl font-black text-slate-400">{tasks.length}</span>
                                <Badge variant="outline" className="border-slate-900/10 text-[8px] px-1 py-0">Global</Badge>
                            </div>
                        </div>
                    </div>
                </div>
            </PageHeader>

            {loading ? (
                <div className="py-20 text-center animate-pulse text-slate-400 font-serif">Compiling master schedule...</div>
            ) : (
                view === 'list' ? (
                    <div className="grid grid-cols-1 gap-4">
                        {getFilteredTasks().map(task => (
                            <TaskCard
                                key={task.id}
                                task={task}
                                entityName={getEntityName(task)}
                                onStatusUpdate={updateTaskStatus}
                                onDelete={handleDelete}
                                onNavigate={() => router.push(`/${task.entityType}s/${task.entityId}`)}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start h-[calc(100vh-280px)] overflow-hidden">
                        <KanbanColumn
                            title="Backlog"
                            status="open"
                            tasks={getFilteredTasks("open")}
                            onStatusUpdate={updateTaskStatus}
                            onDelete={handleDelete}
                            onNavigate={(t: Task) => router.push(`/${t.entityType}s/${t.entityId}`)}
                            entityDetails={(t: Task) => getEntityName(t)}
                        />
                        <KanbanColumn
                            title="In Focus"
                            status="in_progress"
                            tasks={getFilteredTasks("in_progress")}
                            onStatusUpdate={updateTaskStatus}
                            onDelete={handleDelete}
                            onNavigate={(t: Task) => router.push(`/${t.entityType}s/${t.entityId}`)}
                            entityDetails={(t: Task) => getEntityName(t)}
                        />
                        <KanbanColumn
                            title="Resolved"
                            status="done"
                            tasks={getFilteredTasks("done")}
                            onStatusUpdate={updateTaskStatus}
                            onDelete={handleDelete}
                            onNavigate={(t: Task) => router.push(`/${t.entityType}s/${t.entityId}`)}
                            entityDetails={(t: Task) => getEntityName(t)}
                        />
                    </div>
                )
            )}
        </div>
    );
}

function TaskCard({ task, entityName, onStatusUpdate, onDelete, onNavigate }: any) {
    return (
        <Card className="group hover:border-primary transition-all cursor-pointer overflow-hidden border-2 rounded-none shadow-none">
            <CardContent className="p-0">
                <div className={cn(
                    "flex flex-col md:flex-row md:items-center",
                    task.status === 'done' && "opacity-60 bg-slate-50/50"
                )}>
                    {/* Status Toggle Bar */}
                    <div
                        className={cn(
                            "w-full md:w-2 h-2 md:h-24 transition-colors shrink-0",
                            task.status === 'done' ? "bg-green-500" :
                                task.status === 'in_progress' ? "bg-blue-500" : "bg-slate-200"
                        )}
                        onClick={(e) => {
                            e.stopPropagation();
                            const sequence = ["open", "in_progress", "done"];
                            const next = sequence[(sequence.indexOf(task.status) + 1) % 3];
                            onStatusUpdate(task, next);
                        }}
                    />

                    <div className="flex-1 p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-6" onClick={onNavigate}>
                        <div className="space-y-1.5 min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                <Badge className="text-[8px] tracking-[0.2em] px-2 py-0.5 rounded-none uppercase font-bold bg-slate-100 text-slate-600 border-none">
                                    {task.taskType || "TASK"}
                                </Badge>
                                {task.status === 'done' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                            </div>
                            <h3 className={cn(
                                "text-lg font-bold text-slate-900 truncate",
                                task.status === 'done' && "line-through text-slate-400"
                            )}>
                                {task.title}
                            </h3>
                            <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                <div className="flex items-center gap-1.5">
                                    {task.entityType === 'lead' ? <User className="w-3.5 h-3.5" /> : <Briefcase className="w-3.5 h-3.5" />}
                                    <span className="text-slate-900 border-b-2 border-primary/20">{entityName}</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5" />
                                    <span className={cn(
                                        new Date(task.dueDate) < new Date() && task.status !== 'done' ? "text-red-500" : "text-slate-600"
                                    )}>
                                        {new Date(task.dueDate).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 shrink-0">
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                className="opacity-0 group-hover:opacity-100 transition-all text-slate-300 hover:text-red-600 hover:bg-red-50"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(task);
                                }}
                            >
                                <Trash className="w-4 h-4" />
                            </Button>
                            <ChevronRight className="w-5 h-5 text-slate-200 group-hover:text-primary transition-all" />
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

function KanbanColumn({ title, status, tasks, onStatusUpdate, onDelete, onNavigate, entityDetails }: any) {
    return (
        <div className="flex flex-col h-full bg-slate-50/50 border-2 border-slate-900 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.05)] rounded-none overflow-hidden">
            <div className={cn(
                "p-4 border-b-2 border-slate-900 flex items-center justify-between",
                status === 'open' ? "bg-slate-100" :
                    status === 'in_progress' ? "bg-blue-50" : "bg-green-50"
            )}>
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">
                    {title} <span className="ml-2 text-slate-400 font-normal">({tasks.length})</span>
                </h3>
                <div className={cn(
                    "w-2 h-2 rounded-full",
                    status === 'open' ? "bg-slate-300" :
                        status === 'in_progress' ? "bg-blue-500" : "bg-green-500"
                )} />
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {tasks.map((task: any) => (
                    <Card
                        key={task.id}
                        className="group hover:border-slate-900 transition-all cursor-pointer rounded-none border-2 shadow-none overflow-hidden"
                        onClick={() => onNavigate(task)}
                    >
                        <CardContent className="p-4 space-y-3">
                            <div className="flex items-start justify-between gap-2">
                                <Badge className="text-[8px] px-1.5 py-0 rounded-none bg-slate-100 text-slate-500 font-black border-none">
                                    {task.taskType || "TASK"}
                                </Badge>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50 hover:text-red-500"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onDelete(task);
                                    }}
                                >
                                    <Trash className="h-3.5 w-3.5" />
                                </Button>
                            </div>

                            <h4 className={cn(
                                "text-sm font-bold text-slate-900 leading-snug",
                                task.status === 'done' && "line-through text-slate-400"
                            )}>
                                {task.title}
                            </h4>

                            <div className="space-y-2">
                                <div className="flex items-center gap-1.5 text-[9px] font-bold text-primary uppercase tracking-widest border-b border-primary/10 pb-1">
                                    {task.entityType === 'lead' ? <User className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />}
                                    <span className="truncate">{entityDetails(task)}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                        <Clock className="w-3 h-3" />
                                        <span className={cn(
                                            new Date(task.dueDate) < new Date() && task.status !== 'done' ? "text-red-500" : ""
                                        )}>
                                            {new Date(task.dueDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="flex gap-1">
                                        {status !== 'open' && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 bg-slate-50 text-slate-400 hover:text-slate-900"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onStatusUpdate(task, status === 'done' ? 'in_progress' : 'open');
                                                }}
                                            >
                                                <ChevronRight className="h-3 w-3 rotate-180" />
                                            </Button>
                                        )}
                                        {status !== 'done' && (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 bg-slate-50 text-slate-400 hover:text-primary"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    onStatusUpdate(task, status === 'open' ? 'in_progress' : 'done');
                                                }}
                                            >
                                                <ChevronRight className="h-3 w-3" />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
                {tasks.length === 0 && (
                    <div className="py-8 text-center text-slate-300 italic text-[10px] font-bold uppercase tracking-widest">
                        Queue Empty
                    </div>
                )}
            </div>
        </div>
    );
}
