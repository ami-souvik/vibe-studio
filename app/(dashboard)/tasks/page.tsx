"use client";

import { useEffect, useState } from "react";
import { Task, Lead, Project } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/core";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  User,
  Briefcase,
  LayoutGrid,
  List,
  Trash,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { ResponsiveView } from "@/components/dashboard/responsive-view";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { EmptyTable } from "@/components/layout/empty-table";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [leads, setLeads] = useState<Record<string, Lead>>({});
  const [projects, setProjects] = useState<Record<string, Project>>({});
  const [loading, setLoading] = useState(true);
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
          fetch("/api/projects"),
        ]);

        const tasksData = await tasksRes.json();
        const leadsData = await leadsRes.json();
        const projectsData = await projectsRes.json();

        const leadMap: Record<string, Lead> = {};
        leadsData.forEach((l: Lead) => (leadMap[l.id] = l));

        const projectMap: Record<string, Project> = {};
        projectsData.forEach((p: Project) => (projectMap[p.id] = p));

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
          entityType: task.entityType,
        }),
      });

      if (res.ok) {
        setTasks(tasks.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)));
        toast.success(`Task moved to ${nextStatus.replace("_", " ")}`);
      }
    } catch (e) {
      console.error(e);
      toast.error("Status update failure");
    }
  };

  const handleDelete = async (task: Task) => {
    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      const parentPK = encodeURIComponent(
        task.entityType === "project" ? `PROJECT#${task.entityId}` : `LEAD#${task.entityId}`
      );
      const res = await fetch(`/api/tasks/${task.id}?parentPK=${parentPK}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setTasks(tasks.filter((t) => t.id !== task.id));
        toast.success("Task deleted");
      }
    } catch (e) {
      console.error(e);
      toast.error("Deletion failure");
    }
  };

  const getFilteredTasks = (statusFilter?: string) => {
    return tasks
      .filter((t) => {
        const matchStatus = !statusFilter || t.status === statusFilter;

        // Weekly Filtering
        const taskDate = new Date(t.dueDate);
        const inRange = taskDate >= weekRange.start && taskDate <= weekRange.end;

        return matchStatus && inRange;
      })
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  };

  const currentWeekTasks = tasks.filter((t) => {
    const taskDate = new Date(t.dueDate);
    return taskDate >= weekRange.start && taskDate <= weekRange.end;
  });

  const changeWeek = (direction: number) => {
    const next = new Date(currentDate);
    next.setDate(currentDate.getDate() + direction * 7);
    setCurrentDate(next);
  };

  const getEntityName = (task: Task) => {
    if (task.entityType === "lead") return leads[task.entityId]?.name || "Unlinked Lead";
    return projects[task.entityId]?.name || "Unlinked Project";
  };

  return (
    <PageContainer>
      <PageHeader
        title="Operation Board"
        description="Monitor critical path tasks and team deliverables."
        actions={
          <div className="flex bg-slate-100 p-1 rounded-full border border-slate-200">
            <button
              onClick={() => setView("kanban")}
              className={cn(
                "p-2 rounded-full transition-all",
                view === "kanban"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-600"
              )}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView("list")}
              className={cn(
                "p-2 rounded-full transition-all",
                view === "list"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-400 hover:text-zinc-600"
              )}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        }
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mt-8 pb-4 border-b border-slate-100">
          <div className="flex justify-between items-center gap-4 bg-white border border-slate-200 p-2 rounded-2xl shadow-sm">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-400 rounded-xl"
              onClick={() => changeWeek(-1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="text-center min-w-[180px]">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Schedule Scope
              </p>
              <p className="text-sm font-bold text-zinc-900">
                {weekRange.start.toLocaleDateString("en-US", { month: "short", day: "numeric" })} -{" "}
                {weekRange.end.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-400 rounded-xl"
              onClick={() => changeWeek(1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex gap-8">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
                Throughput
              </span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-zinc-900">{currentWeekTasks.length}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Items</span>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">
                Global
              </span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-slate-400">{tasks.length}</span>
                <span className="text-[10px] font-bold text-slate-400 uppercase">Total</span>
              </div>
            </div>
          </div>
        </div>
      </PageHeader>

      {loading ? (
        <div className="py-20 text-center animate-pulse text-slate-400 font-medium tracking-widest uppercase text-xs">
          Compiling master schedule...
        </div>
      ) : tasks.length === 0 ? (
        <EmptyTable label="Tasks" onAction={() => router.push("/leads")} />
      ) : (
        <ResponsiveView
          desktop={
            view === "list" ? (
              <div className="grid grid-cols-1 gap-4">
                {getFilteredTasks().map((task) => (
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start h-[calc(100vh-320px)]">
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
          }
          mobile={getFilteredTasks().map((task) => (
            <MobileCard
              key={task.id}
              title={task.title}
              subtitle={getEntityName(task)}
              status={
                <StatusBadge
                  label={task.status.replace("_", " ")}
                  variant={
                    task.status === "done"
                      ? "green"
                      : task.status === "in_progress"
                        ? "blue"
                        : "zinc"
                  }
                />
              }
              details={[
                { label: "Due Date", value: new Date(task.dueDate).toLocaleDateString() },
                { label: "Type", value: task.taskType || "General" },
              ]}
              actions={
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3 text-xs rounded-full border-slate-100 text-slate-600"
                    onClick={() => {
                      const sequence: Task["status"][] = ["open", "in_progress", "done"];
                      const currentIndex = sequence.indexOf(task.status);
                      const next = sequence[(currentIndex + 1) % 3];
                      updateTaskStatus(task, next);
                    }}
                  >
                    Update Progress
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-slate-300 rounded-full"
                    onClick={() => handleDelete(task)}
                  >
                    <Trash className="w-4 h-4" />
                  </Button>
                </div>
              }
              onClick={() => router.push(`/${task.entityType}s/${task.entityId}`)}
            />
          ))}
        />
      )}
    </PageContainer>
  );
}

interface TaskCardProps {
  task: Task;
  entityName: string;
  onStatusUpdate: (task: Task, status: Task["status"]) => void;
  onDelete: (task: Task) => void;
  onNavigate: () => void;
}

function TaskCard({ task, entityName, onStatusUpdate, onDelete, onNavigate }: TaskCardProps) {
  return (
    <Card className="group hover:ring-2 hover:ring-zinc-900/5 transition-all cursor-pointer overflow-hidden border border-slate-100 rounded-2xl shadow-sm bg-white">
      <CardContent className="p-0">
        <div
          className={cn(
            "flex flex-col md:flex-row md:items-center",
            task.status === "done" && "opacity-60 bg-slate-50/30"
          )}
        >
          {/* Status Sidebar */}
          <div
            className={cn(
              "w-full md:w-1.5 h-1 md:h-24 transition-colors shrink-0",
              task.status === "done"
                ? "bg-emerald-500"
                : task.status === "in_progress"
                  ? "bg-blue-500"
                  : "bg-slate-200"
            )}
            onClick={(e) => {
              e.stopPropagation();
              const sequence: Task["status"][] = ["open", "in_progress", "done"];
              const currentIndex = sequence.indexOf(task.status);
              const next = sequence[(currentIndex + 1) % 3];
              onStatusUpdate(task, next);
            }}
          />

          <div
            className="flex-1 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-6"
            onClick={onNavigate}
          >
            <div className="space-y-1.5 min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <StatusBadge
                  label={task.taskType || "TASK"}
                  variant="zinc"
                  dot={false}
                  className="bg-slate-50 border-none text-[8px]"
                />
                {task.status === "done" && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              </div>
              <h3
                className={cn(
                  "text-lg font-bold text-zinc-900 truncate",
                  task.status === "done" && "line-through text-slate-400"
                )}
              >
                {task.title}
              </h3>
              <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <div className="flex items-center gap-1.5">
                  {task.entityType === "lead" ? (
                    <User className="w-3.5 h-3.5" />
                  ) : (
                    <Briefcase className="w-3.5 h-3.5" />
                  )}
                  <span className="text-zinc-600">{entityName}</span>
                </div>
                <div className="flex items-center gap-1.5 border-l border-slate-100 pl-4">
                  <Calendar className="w-3.5 h-3.5" />
                  <span
                    className={cn(
                      new Date(task.dueDate) < new Date() && task.status !== "done"
                        ? "text-red-500"
                        : "text-slate-500"
                    )}
                  >
                    {new Date(task.dueDate).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <Button
                variant="ghost"
                size="icon-sm"
                className="opacity-0 group-hover:opacity-100 transition-all text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-full"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task);
                }}
              >
                <Trash className="w-4 h-4" />
              </Button>
              <ChevronRight className="w-5 h-5 text-slate-200 group-hover:text-zinc-900 transition-all" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface KanbanColumnProps {
  title: string;
  status: Task["status"];
  tasks: Task[];
  onStatusUpdate: (task: Task, status: Task["status"]) => void;
  onDelete: (task: Task) => void;
  onNavigate: (task: Task) => void;
  entityDetails: (task: Task) => string;
}

function KanbanColumn({
  title,
  status,
  tasks,
  onStatusUpdate,
  onDelete,
  onNavigate,
  entityDetails,
}: KanbanColumnProps) {
  return (
    <div className="flex flex-col h-full bg-white border border-slate-100 rounded-[24px] shadow-sm overflow-hidden">
      <div
        className={cn(
          "p-4 border-b border-slate-50 flex items-center justify-between",
          status === "open"
            ? "bg-slate-50/30"
            : status === "in_progress"
              ? "bg-blue-50/20"
              : "bg-emerald-50/20"
        )}
      >
        <div className="flex items-center gap-2">
          <div
            className={cn(
              "w-2 h-2 rounded-full",
              status === "open"
                ? "bg-slate-300"
                : status === "in_progress"
                  ? "bg-blue-500"
                  : "bg-emerald-500"
            )}
          />
          <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-900">
            {title} <span className="ml-1 text-slate-400 font-bold">({tasks.length})</span>
          </h3>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {tasks.map((task: Task) => (
          <Card
            key={task.id}
            className="group hover:shadow-md transition-all cursor-pointer rounded-2xl border border-slate-100 shadow-sm overflow-hidden bg-white"
            onClick={() => onNavigate(task)}
          >
            <CardContent className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <StatusBadge
                  label={task.taskType || "TASK"}
                  variant="zinc"
                  dot={false}
                  className="bg-slate-50 border-none text-[7px]"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50 hover:text-red-500 rounded-lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(task);
                  }}
                >
                  <Trash className="h-3.5 w-3.5" />
                </Button>
              </div>

              <h4
                className={cn(
                  "text-sm font-bold text-zinc-900 leading-snug",
                  task.status === "done" && "line-through text-slate-400"
                )}
              >
                {task.title}
              </h4>

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[9px] font-bold text-zinc-500 uppercase tracking-widest bg-slate-50/50 p-1.5 rounded-lg border border-slate-50">
                  {task.entityType === "lead" ? (
                    <User className="w-3 h-3 text-slate-400" />
                  ) : (
                    <Briefcase className="w-3 h-3 text-slate-400" />
                  )}
                  <span className="truncate">{entityDetails(task)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                    <Clock className="w-3 h-3" />
                    <span
                      className={cn(
                        new Date(task.dueDate) < new Date() && task.status !== "done"
                          ? "text-red-500"
                          : ""
                      )}
                    >
                      {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    {status !== "open" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 bg-slate-50 text-slate-400 hover:text-zinc-900 rounded-lg"
                        onClick={(e) => {
                          e.stopPropagation();
                          onStatusUpdate(task, status === "done" ? "in_progress" : "open");
                        }}
                      >
                        <ChevronLeft className="h-3 w-3" />
                      </Button>
                    )}
                    {status !== "done" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 bg-slate-50 text-slate-400 hover:text-zinc-900 rounded-lg"
                        onClick={(e) => {
                          e.stopPropagation();
                          onStatusUpdate(task, status === "open" ? "in_progress" : "done");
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
          <div className="py-12 text-center text-slate-300 italic text-[10px] font-bold uppercase tracking-widest">
            Queue Empty
          </div>
        )}
      </div>
    </div>
  );
}
