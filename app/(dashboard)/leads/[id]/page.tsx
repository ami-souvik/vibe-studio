"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Lead, CallLog, Task, SiteVisitDraft, Quotation } from "@/types";
import {
  Badge,
  Button,
  DetailPageSkeleton,
  EmptyState,
  Field,
  Input,
  PageLayout,
  Section,
  SectionContent,
  SectionHeader,
  Select,
  StatusBadge,
} from "@polaris-frame/ui";
import {
  Phone,
  Mail,
  Calendar,
  MapPin,
  Plus,
  ArrowRightCircle,
  Clock,
  Trash,
  Loader2,
  MessageCircle,
  Edit2,
  Check,
  Eye,
  Pencil,
  ClipboardList,
  FileText,
  ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { DocumentSection } from "@/components/documents/document-section";
import { TaskDocumentsDialog } from "@/components/tasks/task-documents-dialog";
import { LeadDialog } from "@/components/leads/lead-dialog";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { toast } from "sonner";
import { DocumentItem } from "@/types";
import { RejectLeadDialog } from "@/components/leads/reject-lead-dialog";
import { RevertLeadDialog } from "@/components/leads/revert-lead-dialog";

export default function LeadDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [lead, setLead] = useState<Lead | null>(null);
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [siteVisits, setSiteVisits] = useState<SiteVisitDraft[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [isRevertDialogOpen, setIsRevertDialogOpen] = useState(false);
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);

  const [showLogForm, setShowLogForm] = useState(false);
  const [newLog, setNewLog] = useState({ summary: "", next_step: "", follow_up_date: "" });

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    dueDate: "",
    assigned_to: "current-user",
    taskType: "Follow-up" as Task["taskType"],
  });
  const [activeTaskDoc, setActiveTaskDoc] = useState<Task | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leadRes, logsRes, tasksRes, visitsRes, quotesRes] = await Promise.all([
          fetch(`/api/leads/${id}`),
          fetch(`/api/call-logs?leadId=${id}`),
          fetch(`/api/tasks?entityId=${id}&entityType=lead`),
          fetch(`/api/site-visit?leadId=${id}`),
          fetch(`/api/quotation?leadId=${id}`),
        ]);
        setLead(await leadRes.json());
        setCallLogs(await logsRes.json());
        setTasks(await tasksRes.json());
        setSiteVisits(await visitsRes.json());
        setQuotations(await quotesRes.json());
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
        setIsEditDialogOpen(false);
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
        setNewTask({ title: "", dueDate: "", assigned_to: "current-user", taskType: "Follow-up" });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsUpdating(false);
    }
  };

  const toggleTaskStatus = async (task: Task) => {
    const nextStatus = task.status === "done" ? "open" : "done";
    try {
      const res = await fetch(`/api/tasks/${task.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus, parentPK: `LEAD#${id}` }),
      });
      if (res.ok) {
        setTasks(tasks.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)));
        toast.success("Task status updated");
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to update status");
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!confirm("Are you sure you want to permanently delete this task?")) return;
    try {
      const res = await fetch(`/api/tasks/${taskId}?parentPK=${encodeURIComponent(`LEAD#${id}`)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setTasks(tasks.filter((t) => t.id !== taskId));
        toast.success("Task deleted successfully");
      }
    } catch (e) {
      console.error(e);
      toast.error("Internal delete error");
    }
  };

  const updateTaskDocs = async (taskId: string, documents: DocumentItem[]) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entityId: id, entityType: "lead", documents }),
      });
      if (res.ok) {
        setTasks(tasks.map((t) => (t.id === taskId ? { ...t, documents } : t)));
        toast.success("Task documentation updated");
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to sync documents");
    }
  };

  if (loading) return <DetailPageSkeleton />;

  if (!lead)
    return (
      <PageLayout
        title="Lead Not Found"
        actions={
          <Button variant="secondary" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        }
      >
        <EmptyState
          icon={<Phone className="h-6 w-6" />}
          title="Lead not found"
          description="This lead record may have been removed."
        />
      </PageLayout>
    );

  return (
    <>
      {/* Dialogs — mounted outside PageLayout so they don't affect layout flow */}
      <LeadDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        lead={lead}
        onSuccess={(updated) => setLead(updated)}
      />
      <RejectLeadDialog
        open={isRejectDialogOpen}
        onOpenChange={setIsRejectDialogOpen}
        lead={lead}
        onSuccess={(updated) => setLead(updated)}
      />
      <RevertLeadDialog
        open={isRevertDialogOpen}
        onOpenChange={setIsRevertDialogOpen}
        lead={lead}
        onSuccess={(updated) => setLead(updated)}
      />
      <ProjectDialog
        open={isProjectDialogOpen}
        onOpenChange={setIsProjectDialogOpen}
        lead={lead}
        siteVisitId={siteVisits.length > 0 ? siteVisits[0].id : null}
      />
      <TaskDocumentsDialog
        task={activeTaskDoc}
        open={!!activeTaskDoc}
        onOpenChange={(open) => !open && setActiveTaskDoc(null)}
        onUpdate={updateTaskDocs}
      />

      <PageLayout
        title={lead.name}
        description={`Recorded on ${new Date(lead.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => router.back()}>
              <ArrowLeft className="size-4" /> Back
            </Button>
            {lead.status !== "rejected" && (
              <Button variant="secondary" size="sm" onClick={() => setIsEditDialogOpen(true)}>
                <Edit2 className="size-4" /> Edit
              </Button>
            )}
            {lead.status === "rejected" && (
              <Button
                variant="secondary"
                size="sm"
                pill
                onClick={() => setIsRevertDialogOpen(true)}
                disabled={isUpdating}
              >
                <ArrowRightCircle className="h-4 w-4 rotate-180" /> Revert
              </Button>
            )}
            {lead.status === "converted" && lead.projectId && (
              <Button
                size="sm"
                variant="secondary"
                pill
                onClick={() => router.push(`/projects/${lead.projectId}`)}
              >
                View Project →
              </Button>
            )}
            {lead.status !== "converted" && lead.status !== "rejected" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsProjectDialogOpen(true)}
                disabled={isUpdating}
              >
                Initiate Project
              </Button>
            )}
            {lead.status !== "rejected" && lead.status !== "converted" && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setIsRejectDialogOpen(true)}
                disabled={isUpdating}
              >
                Reject
              </Button>
            )}
          </div>
        }
      >
        {/* Meta row — phone, email, badges */}
        <div className="flex flex-wrap items-center gap-5 pb-6">
          <div className="flex items-center gap-2 text-[#101010]">
            <Phone className="h-4 w-4 text-[#616161]" />
            <span className="text-sm font-semibold">{lead.phone}</span>
          </div>
          {lead.email && (
            <div className="flex items-center gap-2 text-[#101010]">
              <Mail className="h-4 w-4 text-[#616161]" />
              <span className="text-sm">{lead.email}</span>
            </div>
          )}
          {lead.location && (
            <div className="flex items-center gap-2 text-[#616161]">
              <MapPin className="h-4 w-4 text-[#616161]" />
              <span className="text-sm">{lead.location}</span>
            </div>
          )}
          <StatusBadge
            label={lead.status}
            variant={
              lead.status === "converted"
                ? "green"
                : lead.status === "rejected"
                  ? "red"
                  : lead.status === "new"
                    ? "yellow"
                    : lead.status === "contacted"
                      ? "blue"
                      : "purple"
            }
          />
          <StatusBadge label={lead.source?.replace("_", " ") || "Referral"} variant="purple" />
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Left column — interactions, site visits, quotations */}
          <div className="space-y-6 lg:col-span-2">
            {/* Interaction Archive */}
            <Section>
              <SectionHeader
                icon={<MessageCircle className="h-4 w-4" />}
                title="Interaction Archive"
                description="Chronology of client touchpoints"
                actions={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowLogForm(!showLogForm)}
                  >
                    {showLogForm ? "Cancel" : "Record Follow-up"}
                  </Button>
                }
              />
              <SectionContent className="!p-0">
                {showLogForm && (
                  <div className="space-y-4 border-b border-black/8 bg-[#f7f7f7] p-5">
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <Field label="Summary">
                        <Input
                          placeholder="Discussion essence..."
                          value={newLog.summary}
                          onChange={(e) => setNewLog({ ...newLog, summary: e.target.value })}
                        />
                      </Field>
                      <Field label="Next Agenda">
                        <Input
                          placeholder="Agreed next action..."
                          value={newLog.next_step}
                          onChange={(e) => setNewLog({ ...newLog, next_step: e.target.value })}
                        />
                      </Field>
                    </div>
                    <div className="flex flex-wrap items-end gap-4">
                      <div className="min-w-[180px] flex-1">
                        <Field label="Follow-up Date">
                          <Input
                            type="date"
                            value={newLog.follow_up_date}
                            onChange={(e) =>
                              setNewLog({ ...newLog, follow_up_date: e.target.value })
                            }
                          />
                        </Field>
                      </div>
                      <Button variant="primary" onClick={addCallLog} loading={isUpdating}>
                        {isUpdating ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          "Create interaction"
                        )}
                      </Button>
                    </div>
                  </div>
                )}
                <div className="divide-y divide-black/8">
                  {callLogs.length === 0 && !showLogForm && (
                    <div className="py-14 text-center">
                      <MessageCircle className="mx-auto mb-3 h-9 w-9 text-[#8a8a8a]" />
                      <p className="text-xs font-medium uppercase tracking-wider text-[#616161]">
                        No communications recorded
                      </p>
                    </div>
                  )}
                  {callLogs.map((log) => (
                    <div key={log.id} className="p-5 transition-colors hover:bg-[#fafafa]">
                      <div className="mb-3 flex items-start justify-between gap-2">
                        <Badge tone="neutral">
                          {new Date(log.date).toLocaleDateString()} &bull;{" "}
                          {new Date(log.date).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Badge>
                        <StatusBadge label="Verified Artifact" variant="zinc" />
                      </div>
                      <p className="mb-4 text-sm font-medium leading-relaxed text-[#101010]">
                        {log.summary}
                      </p>
                      <div className="flex flex-wrap items-center gap-8">
                        <div className="space-y-1">
                          <p className="text-[11px] font-medium uppercase tracking-wider text-[#616161]">
                            Agreed Trajectory
                          </p>
                          <div className="flex items-center gap-2 text-sm font-semibold text-[#101010]">
                            <ArrowRightCircle className="h-4 w-4 text-[#616161]" />
                            {log.next_step}
                          </div>
                        </div>
                        {log.follow_up_date && (
                          <div className="space-y-1 border-l border-black/10 pl-8">
                            <p className="text-[11px] font-medium uppercase tracking-wider text-[#616161]">
                              Scheduled Date
                            </p>
                            <div className="flex items-center gap-2 text-sm font-semibold text-[#101010]">
                              <Calendar className="h-4 w-4 text-[#616161]" />
                              {new Date(log.follow_up_date).toLocaleDateString()}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </SectionContent>
            </Section>

            {/* Property Surveys */}
            <Section>
              <SectionHeader
                icon={<MapPin className="h-4 w-4" />}
                title="Property Surveys"
                description="Physical inspections & measurements"
                actions={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => router.push(`/site-visit/new?leadId=${lead.id}`)}
                  >
                    <Plus className="h-4 w-4" />
                    Create
                  </Button>
                }
              />
              <SectionContent className="!p-0">
                <div className="divide-y divide-black/8">
                  {siteVisits.length === 0 && (
                    <div className="py-14 text-center">
                      <MapPin className="mx-auto mb-3 h-9 w-9 text-[#8a8a8a]" />
                      <p className="text-xs font-medium uppercase tracking-wider text-[#616161]">
                        No spatial logs available
                      </p>
                    </div>
                  )}
                  {siteVisits.map((visit) => (
                    <div key={visit.id} className="group p-5 transition-colors hover:bg-[#fafafa]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="mb-1.5 text-xs font-medium uppercase tracking-wider text-[#616161]">
                            {new Date(visit.createdAt).toLocaleDateString()}
                          </div>
                          <h4 className="text-base font-semibold capitalize tracking-tight text-[#101010]">
                            {visit.propertyInfo.type} &bull; {visit.propertyInfo.bhk} BHK
                          </h4>
                          <p className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#616161]">
                            <MapPin className="h-3.5 w-3.5" /> {visit.propertyInfo.location}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge label="Snapshot" variant="zinc" />
                          <Button
                            variant="subtle"
                            size="sm"
                            aria-label="View site visit"
                            onClick={() => router.push(`/site-visit/${visit.id}`)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionContent>
            </Section>

            {/* Quotations */}
            <Section>
              <SectionHeader
                icon={<FileText className="h-4 w-4" />}
                title="Estimations & Quotes"
                description="Financial blueprints for the space"
                actions={
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => router.push(`/quotation/new?leadId=${lead.id}`)}
                  >
                    <Plus className="h-4 w-4" />
                    Generate
                  </Button>
                }
              />
              <SectionContent className="!p-0">
                <div className="divide-y divide-black/8">
                  {quotations.length === 0 && (
                    <div className="py-14 text-center">
                      <FileText className="mx-auto mb-3 h-9 w-9 text-[#8a8a8a]" />
                      <p className="text-xs font-medium uppercase tracking-wider text-[#616161]">
                        No estimations released
                      </p>
                    </div>
                  )}
                  {quotations.map((quote) => (
                    <div key={quote.id} className="group p-5 transition-colors hover:bg-[#fafafa]">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="mb-1.5 text-xs font-medium uppercase tracking-wider text-[#616161]">
                            {new Date(quote.createdAt).toLocaleDateString()} &bull; v{quote.version}
                          </div>
                          <h4 className="text-base font-semibold tracking-tight text-[#101010] tabular-nums">
                            ₹{quote.finalPrice?.toLocaleString()}
                          </h4>
                          <p className="mt-1 font-mono text-[11px] font-medium uppercase tracking-wider text-[#616161]">
                            ID: E-{quote.id.slice(-6).toUpperCase()}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <StatusBadge
                            label={quote.status}
                            variant={
                              quote.status === "approved"
                                ? "green"
                                : quote.status === "sent"
                                  ? "blue"
                                  : "zinc"
                            }
                          />
                          <Button
                            variant="subtle"
                            size="sm"
                            aria-label="Edit quotation"
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              router.push(`/quotation/new?id=${quote.id}`);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="subtle"
                            size="sm"
                            aria-label="View quotation"
                            onClick={() => router.push(`/quotation/${quote.id}`)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionContent>
            </Section>
          </div>

          {/* Right column — tasks, documents */}
          <div className="space-y-6">
            {/* Next Actions */}
            <Section>
              <SectionHeader
                title={
                  <div className="flex items-center gap-2">
                    <span className="text-[13.5px] font-semibold text-[#101010]">Next Actions</span>
                    <Badge tone="neutral">
                      {tasks.filter((t) => t.status !== "done").length} Pending
                    </Badge>
                  </div>
                }
                actions={
                  <Button
                    variant="subtle"
                    size="sm"
                    aria-label={showTaskForm ? "Close task form" : "Add task"}
                    onClick={() => setShowTaskForm(!showTaskForm)}
                  >
                    <Plus
                      className={cn("h-4 w-4 transition-transform", showTaskForm && "rotate-45")}
                    />
                  </Button>
                }
              />
              <SectionContent className="!p-0">
                {showTaskForm && (
                  <div className="space-y-3 border-b border-black/8 bg-[#f7f7f7] p-4 animate-in fade-in duration-300">
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Type">
                        <Select
                          value={newTask.taskType}
                          onChange={(e) =>
                            setNewTask({
                              ...newTask,
                              taskType: e.target.value as typeof newTask.taskType,
                            })
                          }
                          className="h-8 text-xs"
                        >
                          <option value="Follow-up">Follow-up</option>
                          <option value="Negotiation">Negotiation</option>
                          <option value="Quotation">Quotation</option>
                          <option value="Site Visit">Site Visit</option>
                          <option value="Design">Design</option>
                        </Select>
                      </Field>
                      <Field label="Deadline">
                        <Input
                          type="date"
                          className="text-xs"
                          value={newTask.dueDate}
                          onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                        />
                      </Field>
                    </div>
                    <Input
                      placeholder="Objective..."
                      value={newTask.title}
                      onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    />
                    <Button
                      variant="primary"
                      className="w-full"
                      size="sm"
                      onClick={addTask}
                      loading={isUpdating}
                    >
                      {isUpdating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Action"}
                    </Button>
                  </div>
                )}
                <div className="divide-y divide-black/8">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className={cn(
                        "group flex items-center justify-between border-l-2 p-4 transition-all",
                        task.status === "done"
                          ? "border-[#136835]/40"
                          : "border-transparent hover:bg-[#fafafa]"
                      )}
                    >
                      <div className="flex min-w-0 items-start gap-3 pr-3">
                        <button
                          type="button"
                          onClick={() => toggleTaskStatus(task)}
                          className={cn(
                            "mt-0.5 flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-lg border-2 transition-all",
                            task.status === "done"
                              ? "border-[#136835] bg-[#136835] text-white"
                              : "border-black/20 hover:border-[#101010]"
                          )}
                        >
                          {task.status === "done" && <Check className="h-3 w-3" />}
                        </button>
                        <div className="flex min-w-0 flex-col">
                          <span
                            className={cn(
                              "truncate text-sm font-semibold tracking-tight transition-all",
                              task.status === "done"
                                ? "text-[#8a8a8a] line-through"
                                : "text-[#101010]"
                            )}
                          >
                            {task.title}
                          </span>
                          <div className="mt-1 flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider">
                            <span className="text-[#616161]">{task.taskType}</span>
                            <span
                              className={cn(
                                "flex items-center gap-1",
                                new Date(task.dueDate) < new Date() && task.status !== "done"
                                  ? "text-[#b91c1c]"
                                  : "text-[#616161]"
                              )}
                            >
                              <Clock className="h-3 w-3" />
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <Button
                          variant="subtle"
                          size="sm"
                          aria-label="Task documents"
                          onClick={() => setActiveTaskDoc(task)}
                        >
                          <FileText className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="danger-soft"
                          size="sm"
                          aria-label="Delete task"
                          onClick={() => deleteTask(task.id)}
                        >
                          <Trash className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {tasks.length === 0 && !showTaskForm && (
                    <div className="py-12 text-center">
                      <ClipboardList className="mx-auto mb-3 h-8 w-8 text-[#8a8a8a]" />
                      <p className="text-xs font-medium uppercase tracking-wider text-[#616161]">
                        No pending actions
                      </p>
                    </div>
                  )}
                </div>
              </SectionContent>
            </Section>

            <DocumentSection
              documents={lead.documents || []}
              onUpdate={async (docs) => await updateLead({ documents: docs })}
              title="Documents"
              isUpdating={isUpdating}
            />
          </div>
        </div>
      </PageLayout>
    </>
  );
}
