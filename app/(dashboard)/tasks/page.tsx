"use client";

import { useEffect, useState, useMemo } from "react";
import { Task, Lead, Project } from "@/types";
import { Button } from "@polaris-frame/ui";
import {
  Clock,
  ChevronLeft,
  ChevronRight,
  User,
  Briefcase,
  Trash,
  Search,
  ChevronDown,
  X,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Minus,
} from "lucide-react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { EmptyTable } from "@/components/layout/empty-table";
import { Skeleton } from "@/components/ui/skeleton";

type FilterState = {
  search: string;
  entityType: "all" | "lead" | "project";
  taskType: Task["taskType"] | "all";
};

const TASK_TYPES: Task["taskType"][] = [
  "Follow-up",
  "Negotiation",
  "Quotation",
  "Site Visit",
  "Design",
  "Other",
];

const TASK_TYPE_COLORS: Record<string, string> = {
  "Follow-up": "bg-blue-500/15 text-blue-400 border-blue-500/20",
  Negotiation: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20",
  Quotation: "bg-purple-500/15 text-purple-400 border-purple-500/20",
  "Site Visit": "bg-green-500/15 text-green-400 border-green-500/20",
  Design: "bg-orange-500/15 text-orange-400 border-orange-500/20",
  Other: "bg-zinc-500/15 text-zinc-400 border-zinc-500/20",
};

function getPriorityFromDueDate(dueDate: string, status: Task["status"]) {
  if (status === "done") return "done";
  const diff = new Date(dueDate).getTime() - Date.now();
  const days = diff / (1000 * 60 * 60 * 24);
  if (days < 0) return "overdue";
  if (days < 2) return "high";
  if (days < 7) return "medium";
  return "low";
}

function PriorityIcon({ priority }: { priority: string }) {
  if (priority === "overdue") return <AlertCircle className="w-3.5 h-3.5 text-red-400" />;
  if (priority === "high") return <ArrowUp className="w-3.5 h-3.5 text-orange-400" />;
  if (priority === "medium") return <Minus className="w-3.5 h-3.5 text-yellow-400" />;
  return <ArrowDown className="w-3.5 h-3.5 text-blue-400" />;
}

function FilterDropdown({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);
  const isActive = value !== "all";

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          "flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.1em] border transition-colors",
          isActive
            ? "bg-[var(--accent-default)]/15 text-[var(--accent-default)] border-[var(--accent-default)]/30"
            : "bg-[#1A1D2B] text-[#9498B8] border-[#2A2D3E] hover:border-[#363A52] hover:text-[#F0F2FA]"
        )}
      >
        {selected?.label || label}
        <ChevronDown className="w-3 h-3" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute top-full mt-1 left-0 z-20 bg-[#1A1D2B] border border-[#2A2D3E] shadow-xl overflow-hidden min-w-[140px]">
            {options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "w-full text-left px-3 py-2 text-xs transition-colors",
                  opt.value === value
                    ? "text-[var(--accent-default)] bg-[var(--accent-default)]/10"
                    : "text-[#9498B8] hover:text-[#F0F2FA] hover:bg-[#212436]"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [leads, setLeads] = useState<Record<string, Lead>>({});
  const [projects, setProjects] = useState<Record<string, Project>>({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    entityType: "all",
    taskType: "all",
  });
  const router = useRouter();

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

  const getEntityName = (task: Task) => {
    if (task.entityType === "lead") return leads[task.entityId]?.name || "Unlinked Lead";
    return projects[task.entityId]?.name || "Unlinked Project";
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (filters.entityType !== "all" && t.entityType !== filters.entityType) return false;
      if (filters.taskType !== "all" && t.taskType !== filters.taskType) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        const name = getEntityName(t).toLowerCase();
        if (!t.title.toLowerCase().includes(q) && !name.includes(q)) return false;
      }
      return true;
    });
  }, [tasks, filters, leads, projects]);

  const getColumnTasks = (status: Task["status"]) =>
    filteredTasks
      .filter((t) => t.status === status)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const hasActiveFilters =
    filters.search || filters.entityType !== "all" || filters.taskType !== "all";

  const clearFilters = () => setFilters({ search: "", entityType: "all", taskType: "all" });

  const pendingCount = tasks.filter((t) => t.status !== "done").length;

  return (
    <div className="flex flex-col h-full overflow-hidden mx-auto w-6xl">
      {/* ── Page header ── */}
      <div className="shrink-0 px-4 md:px-6 py-4 md:py-5 border-b border-[#2A2D3E]">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black tracking-[-0.02em] text-[#F0F2FA]">
              Operation Board
            </h1>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5C6080] mt-1">
              {pendingCount} pending · {tasks.length} total
            </p>
          </div>

          {/* Stats pills */}
          <div className="flex gap-3">
            {(
              [
                { label: "To Do", status: "open", color: "text-[#9498B8]" },
                {
                  label: "In Progress",
                  status: "in_progress",
                  color: "text-[var(--accent-default)]",
                },
                { label: "Done", status: "done", color: "text-green-400" },
              ] as { label: string; status: Task["status"]; color: string }[]
            ).map(({ label, status, color }) => (
              <div
                key={status}
                className="flex flex-col items-center bg-[#1A1D2B] border border-[#2A2D3E] px-4 py-2"
              >
                <span className={cn("text-lg font-bold", color)}>
                  {tasks.filter((t) => t.status === status).length}
                </span>
                <span className="text-[10px] text-[#5C6080] font-medium uppercase tracking-wider">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Filter bar ── */}
        <div className="flex flex-wrap items-center gap-2 mt-3">
          {/* Search */}
          <div className="relative flex-1 min-w-[180px] max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5C6080]" />
            <input
              type="text"
              placeholder="Search tasks…"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              className="w-full bg-[#1A1D2B] border border-[#2A2D3E] pl-8 pr-3 py-1.5 text-xs text-[#F0F2FA] placeholder-[#5C6080] focus:outline-none focus:border-[#F05722]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <FilterDropdown
              label="Epic"
              value={filters.entityType}
              onChange={(v) =>
                setFilters((f) => ({ ...f, entityType: v as FilterState["entityType"] }))
              }
              options={[
                { label: "All Epics", value: "all" },
                { label: "Leads", value: "lead" },
                { label: "Projects", value: "project" },
              ]}
            />
            <FilterDropdown
              label="Type"
              value={filters.taskType as string}
              onChange={(v) =>
                setFilters((f) => ({ ...f, taskType: v as FilterState["taskType"] }))
              }
              options={[
                { label: "All Types", value: "all" },
                ...TASK_TYPES.map((t) => ({ label: t!, value: t! })),
              ]}
            />

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-[#9498B8] hover:text-[#F87171] transition-colors"
              >
                <X className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>

          {hasActiveFilters && (
            <span className="text-xs text-[#5C6080] ml-auto">
              {filteredTasks.length} of {tasks.length} tasks
            </span>
          )}
        </div>
      </div>

      {/* ── Kanban area ── */}
      <div className="flex-1 overflow-hidden px-4 md:px-6 py-4 md:py-5">
        {loading ? (
          <div className="hidden md:grid grid-cols-3 gap-5 h-full">
            {["To Do", "In Progress", "Done"].map((col) => (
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
        ) : tasks.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <EmptyTable label="Tasks" onAction={() => router.push("/leads")} />
          </div>
        ) : (
          <>
            {/* Desktop kanban */}
            <div className="hidden md:grid grid-cols-3 gap-2 h-full">
              {(
                [
                  { title: "TO DO", status: "open" as Task["status"] },
                  { title: "IN PROGRESS", status: "in_progress" as Task["status"] },
                  { title: "DONE", status: "done" as Task["status"] },
                ] as { title: string; status: Task["status"] }[]
              ).map(({ title, status }) => (
                <KanbanColumn
                  key={status}
                  title={title}
                  status={status}
                  tasks={getColumnTasks(status)}
                  onStatusUpdate={updateTaskStatus}
                  onDelete={handleDelete}
                  onNavigate={(t) => router.push(`/${t.entityType}s/${t.entityId}`)}
                  entityDetails={getEntityName}
                />
              ))}
            </div>

            {/* Mobile list */}
            <div className="md:hidden space-y-3 overflow-y-auto h-full pb-4 custom-scrollbar">
              {filteredTasks
                .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
                .map((task) => (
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
                          size="sm"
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
    <div className="flex flex-col min-h-0 border border-[#2A2D3E] overflow-hidden bg-[#0D0F1A]">
      {/* Column header */}
      <div className="shrink-0 px-4 py-3 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: columnAccent }} />
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#F0F2FA]">
          {title}{" "}
          <span className="text-[#5C6080] font-medium normal-case tracking-normal">
            {tasks.length}
          </span>
        </h3>
        {status === "open" &&
          tasks.some((t) => getPriorityFromDueDate(t.dueDate, t.status) === "overdue") && (
            <span className="ml-auto text-[10px] text-red-400 font-medium">
              {
                tasks.filter((t) => getPriorityFromDueDate(t.dueDate, t.status) === "overdue")
                  .length
              }{" "}
              overdue
            </span>
          )}
      </div>

      {/* Scrollable card list */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5 custom-scrollbar min-h-0">
        {tasks.map((task) => {
          const priority = getPriorityFromDueDate(task.dueDate, task.status);
          const typeColor = TASK_TYPE_COLORS[task.taskType || "Other"] || TASK_TYPE_COLORS["Other"];

          return (
            <div
              key={task.id}
              className="group bg-[#1A1D2B] border border-[#2A2D3E] p-3.5 cursor-pointer transition-all hover:border-[#363A52] hover:bg-[#212436]"
              onClick={() => onNavigate(task)}
            >
              {/* Top row: type badge + delete */}
              <div className="flex items-start justify-between gap-2 mb-2.5">
                <span
                  className={cn(
                    "inline-flex items-center px-2 py-0.5 text-[9px] font-black border uppercase tracking-[0.15em]",
                    typeColor
                  )}
                >
                  {task.taskType || "TASK"}
                </span>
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
              <div className="flex items-center gap-1.5 text-[10px] text-[#5C6080] bg-[#0D0F1A] px-2.5 py-1.5 border border-[#2A2D3E] mb-2.5">
                {task.entityType === "lead" ? (
                  <User className="w-3 h-3 text-[#5C6080] shrink-0" />
                ) : (
                  <Briefcase className="w-3 h-3 text-[#5C6080] shrink-0" />
                )}
                <span className="truncate">{entityDetails(task)}</span>
              </div>

              {/* Footer: priority + due date + subtasks + nav buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center gap-1">
                    <PriorityIcon priority={priority} />
                    <span
                      className={cn(
                        "text-xs",
                        priority === "overdue"
                          ? "text-red-400"
                          : priority === "high"
                            ? "text-orange-400"
                            : "text-[#5C6080]"
                      )}
                    >
                      {new Date(task.dueDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  {task.subtasks && task.subtasks.length > 0 && (
                    <span className="text-[10px] text-[#5C6080] bg-[#1A1D2B] border border-[#2A2D3E] px-1.5 py-0.5 rounded">
                      {task.subtasks.filter((s) => s.status === "done").length}/
                      {task.subtasks.length}
                    </span>
                  )}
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
          );
        })}

        {tasks.length === 0 && (
          <div className="flex items-center justify-center h-20 text-[#5C6080] text-xs">
            No tasks
          </div>
        )}
      </div>
    </div>
  );
}
