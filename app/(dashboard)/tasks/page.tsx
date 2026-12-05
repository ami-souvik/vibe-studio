"use client";

import { useEffect, useState, useMemo } from "react";
import { Task, Lead, Project } from "@/types";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  MobileCard,
  PageLayout,
  Select,
  Skeleton,
  StatusBadge,
} from "@polaris-frame/ui";
import {
  ChevronLeft,
  ChevronRight,
  User,
  Briefcase,
  Trash,
  Search,
  X,
  AlertCircle,
  ArrowUp,
  ArrowDown,
  Minus,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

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

type BadgeTone = "neutral" | "success" | "warning" | "critical" | "info" | "purple" | "pink";

const TASK_TYPE_TONE: Record<string, BadgeTone> = {
  "Follow-up": "info",
  Negotiation: "warning",
  Quotation: "purple",
  "Site Visit": "success",
  Design: "pink",
  Other: "neutral",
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
  if (priority === "overdue") return <AlertCircle className="h-3.5 w-3.5 text-[#b91c1c]" />;
  if (priority === "high") return <ArrowUp className="h-3.5 w-3.5 text-[#c2410c]" />;
  if (priority === "medium") return <Minus className="h-3.5 w-3.5 text-[#a16207]" />;
  return <ArrowDown className="h-3.5 w-3.5 text-[#005bd3]" />;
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
    <PageLayout
      title="Operation Board"
      description={`${pendingCount} pending · ${tasks.length} total`}
      actions={
        <div className="flex gap-2">
          {(
            [
              { label: "To Do", status: "open", color: "text-[#616161]" },
              { label: "In Progress", status: "in_progress", color: "text-[#005bd3]" },
              { label: "Done", status: "done", color: "text-[#136835]" },
            ] as { label: string; status: Task["status"]; color: string }[]
          ).map(({ label, status, color }) => (
            <div
              key={status}
              className="flex flex-col items-center rounded-xl border border-black/8 bg-[#fafafa] px-3.5 py-1.5"
            >
              <span className={cn("text-base font-semibold tabular-nums", color)}>
                {tasks.filter((t) => t.status === status).length}
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-[#616161]">
                {label}
              </span>
            </div>
          ))}
        </div>
      }
    >
      {/* ── Filter bar ── */}
      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <div className="min-w-[200px] flex-1 sm:max-w-xs">
          <Input
            prefix={<Search className="h-3.5 w-3.5" />}
            type="text"
            placeholder="Search tasks…"
            value={filters.search}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-36">
            <Select
              aria-label="Filter by epic"
              value={filters.entityType}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  entityType: e.target.value as FilterState["entityType"],
                }))
              }
            >
              <option value="all">All Epics</option>
              <option value="lead">Leads</option>
              <option value="project">Projects</option>
            </Select>
          </div>

          <div className="w-40">
            <Select
              aria-label="Filter by task type"
              value={filters.taskType as string}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  taskType: e.target.value as FilterState["taskType"],
                }))
              }
            >
              <option value="all">All Types</option>
              {TASK_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </div>

          {hasActiveFilters && (
            <Button variant="subtle" size="sm" onClick={clearFilters}>
              <X className="h-3.5 w-3.5" />
              Clear
            </Button>
          )}
        </div>

        {hasActiveFilters && (
          <span className="ml-auto text-xs text-[#616161]">
            {filteredTasks.length} of {tasks.length} tasks
          </span>
        )}
      </div>

      {/* ── Kanban area ── */}
      <div>
        {loading ? (
          <div className="hidden grid-cols-3 gap-4 md:grid">
            {["To Do", "In Progress", "Done"].map((col) => (
              <div
                key={col}
                className="flex flex-col gap-3 rounded-xl border border-black/8 bg-[#f7f7f7] p-4"
              >
                <Skeleton className="h-5 w-24" />
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-full rounded-xl" />
                ))}
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="h-6 w-6" />}
            title="No tasks yet"
            description="Create follow-ups or execution tasks from any lead or project page."
            action={<Button onClick={() => router.push("/leads")}>Browse Leads</Button>}
          />
        ) : (
          <>
            {/* Desktop kanban */}
            <div className="hidden grid-cols-3 gap-4 md:grid md:h-[calc(100vh-270px)] md:min-h-[420px]">
              {(
                [
                  { title: "To Do", status: "open" as Task["status"] },
                  { title: "In Progress", status: "in_progress" as Task["status"] },
                  { title: "Done", status: "done" as Task["status"] },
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
            <div className="space-y-3 pb-4 md:hidden">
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
                          variant="danger-soft"
                          size="sm"
                          aria-label="Delete task"
                          onClick={() => handleDelete(task)}
                        >
                          <Trash className="h-3.5 w-3.5" />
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
    </PageLayout>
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
    status === "open" ? "#616161" : status === "in_progress" ? "#005bd3" : "#136835";

  return (
    <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-black/8 bg-[#f7f7f7]">
      {/* Column header */}
      <div className="flex shrink-0 items-center gap-2 border-b border-black/8 bg-[#fafafa] px-4 py-3">
        <div className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: columnAccent }} />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#101010]">{title}</h3>
        <Badge tone="neutral">{tasks.length}</Badge>
        {status === "open" &&
          tasks.some((t) => getPriorityFromDueDate(t.dueDate, t.status) === "overdue") && (
            <span className="ml-auto text-xs font-medium text-[#b91c1c]">
              {
                tasks.filter((t) => getPriorityFromDueDate(t.dueDate, t.status) === "overdue")
                  .length
              }{" "}
              overdue
            </span>
          )}
      </div>

      {/* Scrollable card list */}
      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3">
        {tasks.map((task) => {
          const priority = getPriorityFromDueDate(task.dueDate, task.status);
          const tone = TASK_TYPE_TONE[task.taskType || "Other"] || "neutral";

          return (
            <Card
              key={task.id}
              className="group cursor-pointer p-3.5 transition-shadow hover:shadow-md"
              onClick={() => onNavigate(task)}
            >
              {/* Top row: type badge + delete */}
              <div className="mb-2.5 flex items-start justify-between gap-2">
                <Badge tone={tone}>{task.taskType || "Task"}</Badge>
                <Button
                  variant="danger-soft"
                  size="sm"
                  aria-label="Delete task"
                  className="opacity-0 transition-opacity group-hover:opacity-100"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(task);
                  }}
                >
                  <Trash className="h-3.5 w-3.5" />
                </Button>
              </div>

              {/* Title */}
              <h4
                className={cn(
                  "mb-3 text-sm font-medium leading-snug text-[#101010]",
                  task.status === "done" && "text-[#8a8a8a] line-through"
                )}
              >
                {task.title}
              </h4>

              {/* Entity label */}
              <div className="mb-2.5 flex items-center gap-1.5 rounded-lg border border-black/8 bg-[#f7f7f7] px-2.5 py-1.5 text-xs text-[#616161]">
                {task.entityType === "lead" ? (
                  <User className="h-3.5 w-3.5 shrink-0 text-[#616161]" />
                ) : (
                  <Briefcase className="h-3.5 w-3.5 shrink-0 text-[#616161]" />
                )}
                <span className="truncate">{entityDetails(task)}</span>
              </div>

              {/* Footer: priority + due date + subtasks + nav buttons */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <PriorityIcon priority={priority} />
                    <span
                      className={cn(
                        "text-xs",
                        priority === "overdue"
                          ? "font-medium text-[#b91c1c]"
                          : priority === "high"
                            ? "font-medium text-[#c2410c]"
                            : "text-[#616161]"
                      )}
                    >
                      {new Date(task.dueDate).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </span>
                  </div>
                  {task.subtasks && task.subtasks.length > 0 && (
                    <Badge tone="neutral">
                      {task.subtasks.filter((s) => s.status === "done").length}/
                      {task.subtasks.length}
                    </Badge>
                  )}
                </div>

                <div className="flex gap-1">
                  {status !== "open" && (
                    <Button
                      variant="subtle"
                      size="sm"
                      aria-label="Move to previous stage"
                      onClick={(e) => {
                        e.stopPropagation();
                        onStatusUpdate(task, status === "done" ? "in_progress" : "open");
                      }}
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </Button>
                  )}
                  {status !== "done" && (
                    <Button
                      variant="subtle"
                      size="sm"
                      aria-label="Move to next stage"
                      onClick={(e) => {
                        e.stopPropagation();
                        onStatusUpdate(task, status === "open" ? "in_progress" : "done");
                      }}
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}

        {tasks.length === 0 && (
          <div className="flex h-20 items-center justify-center text-xs text-[#8a8a8a]">
            No tasks
          </div>
        )}
      </div>
    </div>
  );
}
