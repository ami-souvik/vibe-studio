"use client";

import { useEffect, useState } from "react";
import { Task, Lead, Project } from "@/types";
import { Button } from "shared";
import { Clock, ChevronLeft, ChevronRight, User, Briefcase, Trash } from "lucide-react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { EmptyTable } from "@/components/layout/empty-table";
import { Skeleton } from "@/components/ui/skeleton";

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [leads, setLeads] = useState<Record<string, Lead>>({});
  const [projects, setProjects] = useState<Record<string, Project>>({});
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const router = useRouter();

  const getWeekRange = (date: Date) => {
    const start = new Date(date);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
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
      } catch {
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
    } catch {
      toast.error("Status update failure");
    }
  };

  const handleDelete = async (task: Task) => {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      const parentPK = encodeURIComponent(
        task.entityType === "project" ? `PROJECT#${task.entityId}` : `LEAD#${task.entityId}`
      );
      const res = await fetch(`/api/tasks/${task.id}?parentPK=${parentPK}`, { method: "DELETE" });
      if (res.ok) {
        setTasks(tasks.filter((t) => t.id !== task.id));
        toast.success("Task deleted");
      }
    } catch {
      toast.error("Deletion failure");
    }
  };

  const getFilteredTasks = (statusFilter?: string) => {
    return tasks
      .filter((t) => {
        const matchStatus = !statusFilter || t.status === statusFilter;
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
    <div className="flex flex-col h-full overflow-hidden mx-auto w-6xl">
      {/* ── Sticky page header ── */}
      <div className="shrink-0 px-4 md:px-6 py-4 md:py-6 border-b border-[#2A2D3E]">
        {/* Title row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#F0F2FA]">Operation Board</h1>
            <p className="text-sm text-[#9498B8] mt-0.5">
              Monitor critical path tasks and team deliverables.
            </p>
          </div>

          {/* Week nav + stats */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Week picker */}
            <div className="flex items-center gap-2 bg-[#1A1D2B] border border-[#2A2D3E] p-1.5 rounded-xl">
              <Button variant="ghost" size="icon-sm" onClick={() => changeWeek(-1)}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <div className="text-center min-w-[180px]">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#5C6080]">
                  Schedule Scope
                </p>
                <p className="text-sm font-semibold text-[#F0F2FA]">
                  {weekRange.start.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                  })}{" "}
                  –{" "}
                  {weekRange.end.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={() => changeWeek(1)}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            {/* Stats */}
            <div className="flex gap-6">
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5C6080]">
                  This Week
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-bold text-[#F0F2FA]">
                    {currentWeekTasks.length}
                  </span>
                  <span className="text-xs text-[#5C6080]">items</span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5C6080]">
                  Global
                </span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-bold text-[#9498B8]">{tasks.length}</span>
                  <span className="text-xs text-[#5C6080]">total</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Kanban area (fills remaining height) ── */}
      <div className="flex-1 overflow-hidden px-4 md:px-6 py-4 md:py-5">
        {loading ? (
          <>
            <div className="hidden md:grid grid-cols-3 gap-5 h-full">
              {["Backlog", "In Progress", "Done"].map((col) => (
                <div
                  key={col}
                  className="flex flex-col gap-3 bg-[#1A1D2B] border border-[#2A2D3E] rounded-2xl p-4"
                >
                  <Skeleton className="h-5 w-24" />
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-20 w-full rounded-xl" />
                  ))}
                </div>
              ))}
            </div>
            <div className="md:hidden space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full rounded-2xl" />
              ))}
            </div>
          </>
        ) : tasks.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <EmptyTable label="Tasks" onAction={() => router.push("/leads")} />
          </div>
        ) : (
          <>
            {/* Desktop kanban — 3 columns fill full height */}
            <div className="hidden md:grid grid-cols-3 gap-5 h-full">
              <KanbanColumn
                title="Backlog"
                status="open"
                tasks={getFilteredTasks("open")}
                onStatusUpdate={updateTaskStatus}
                onDelete={handleDelete}
                onNavigate={(t) => router.push(`/${t.entityType}s/${t.entityId}`)}
                entityDetails={(t) => getEntityName(t)}
              />
              <KanbanColumn
                title="In Focus"
                status="in_progress"
                tasks={getFilteredTasks("in_progress")}
                onStatusUpdate={updateTaskStatus}
                onDelete={handleDelete}
                onNavigate={(t) => router.push(`/${t.entityType}s/${t.entityId}`)}
                entityDetails={(t) => getEntityName(t)}
              />
              <KanbanColumn
                title="Resolved"
                status="done"
                tasks={getFilteredTasks("done")}
                onStatusUpdate={updateTaskStatus}
                onDelete={handleDelete}
                onNavigate={(t) => router.push(`/${t.entityType}s/${t.entityId}`)}
                entityDetails={(t) => getEntityName(t)}
              />
            </div>

            {/* Mobile list */}
            <div className="md:hidden space-y-3 overflow-y-auto h-full pb-4 custom-scrollbar">
              {getFilteredTasks().map((task) => (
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
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          const seq: Task["status"][] = ["open", "in_progress", "done"];
                          const next = seq[(seq.indexOf(task.status) + 1) % 3];
                          updateTaskStatus(task, next);
                        }}
                      >
                        Next Stage
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-[#F87171]"
                        onClick={() => handleDelete(task)}
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                  }
                  onClick={() => router.push(`/${task.entityType}s/${task.entityId}`)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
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
  const columnAccent =
    status === "open" ? "#9498B8" : status === "in_progress" ? "var(--accent-default)" : "#4ADE80";

  return (
    <div className="flex flex-col min-h-0 bg-[#1A1D2B] border border-[#2A2D3E] rounded-2xl overflow-hidden">
      {/* Column header */}
      <div className="shrink-0 px-4 py-3 border-b border-[#2A2D3E] flex items-center gap-2">
        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: columnAccent }} />
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#F0F2FA]">
          {title}{" "}
          <span className="text-[#5C6080] font-medium normal-case tracking-normal">
            ({tasks.length})
          </span>
        </h3>
      </div>

      {/* Scrollable card list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar min-h-0">
        {tasks.map((task) => (
          <div
            key={task.id}
            className="group bg-[#212436] border border-[#2A2D3E] hover:border-[#363A52] rounded-xl p-3.5 cursor-pointer transition-all"
            onClick={() => onNavigate(task)}
          >
            {/* Top row: type badge + delete */}
            <div className="flex items-start justify-between gap-2 mb-2.5">
              <StatusBadge label={task.taskType || "TASK"} variant="zinc" dot={false} />
              <button
                className="opacity-0 group-hover:opacity-100 transition-all p-1 rounded-lg hover:bg-[#2E1A1A] text-[#5C6080] hover:text-[#F87171]"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(task);
                }}
              >
                <Trash className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Title */}
            <h4
              className={cn(
                "text-sm font-medium text-[#F0F2FA] leading-snug mb-3",
                task.status === "done" && "line-through text-[#5C6080]"
              )}
            >
              {task.title}
            </h4>

            {/* Entity label */}
            <div className="flex items-center gap-1.5 text-xs text-[#9498B8] bg-[#1A1D2B] px-2.5 py-1.5 rounded-lg border border-[#2A2D3E] mb-2.5">
              {task.entityType === "lead" ? (
                <User className="w-3 h-3 text-[#5C6080] shrink-0" />
              ) : (
                <Briefcase className="w-3 h-3 text-[#5C6080] shrink-0" />
              )}
              <span className="truncate">{entityDetails(task)}</span>
            </div>

            {/* Due date + move buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs text-[#5C6080]">
                <Clock className="w-3 h-3" />
                <span
                  className={cn(
                    new Date(task.dueDate) < new Date() && task.status !== "done"
                      ? "text-[#F87171]"
                      : ""
                  )}
                >
                  {new Date(task.dueDate).toLocaleDateString()}
                </span>
              </div>
              <div className="flex gap-1">
                {status !== "open" && (
                  <button
                    className="p-1 rounded-lg bg-[#1A1D2B] border border-[#2A2D3E] text-[#5C6080] hover:text-[#F0F2FA] transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStatusUpdate(task, status === "done" ? "in_progress" : "open");
                    }}
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </button>
                )}
                {status !== "done" && (
                  <button
                    className="p-1 rounded-lg bg-[#1A1D2B] border border-[#2A2D3E] text-[#5C6080] hover:text-[#F0F2FA] transition-colors"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStatusUpdate(task, status === "open" ? "in_progress" : "done");
                    }}
                  >
                    <ChevronRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {tasks.length === 0 && (
          <div className="flex items-center justify-center h-20 text-[#5C6080] text-xs">
            Queue empty
          </div>
        )}
      </div>
    </div>
  );
}
