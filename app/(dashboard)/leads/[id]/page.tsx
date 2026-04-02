"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Lead, CallLog, Task, SiteVisitDraft } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Input,
  Textarea,
} from "@/components/ui/core";
import { Label } from "@/components/ui/label";
import {
  Phone,
  Mail,
  Calendar,
  MapPin,
  Plus,
  XCircle,
  ArrowRightCircle,
  Clock,
  Trash,
  Loader2,
  MessageCircle,
  Edit2,
  Check,
  Eye,
  ClipboardList,
  FileText,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { DocumentSection } from "@/components/documents/document-section";
import { TaskDocumentsDialog } from "@/components/tasks/task-documents-dialog";
import { LeadDialog } from "@/components/leads/lead-dialog";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { toast } from "sonner";
import { DocumentItem } from "@/types";

export default function LeadDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [lead, setLead] = useState<Lead | null>(null);
  const [callLogs, setCallLogs] = useState<CallLog[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [siteVisits, setSiteVisits] = useState<SiteVisitDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const [showLogForm, setShowLogForm] = useState(false);
  const [newLog, setNewLog] = useState({ summary: "", next_step: "", follow_up_date: "" });

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [newTask, setNewTask] = useState({
    title: "",
    dueDate: "",
    taskType: "Follow-up" as Task["taskType"],
  });
  const [activeTaskDoc, setActiveTaskDoc] = useState<Task | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leadRes, logsRes, tasksRes, visitsRes] = await Promise.all([
          fetch(`/api/leads/${id}`),
          fetch(`/api/call-logs?leadId=${id}`),
          fetch(`/api/tasks?entityId=${id}&entityType=lead`),
          fetch(`/api/site-visit?leadId=${id}`),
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

  const [isProjectDialogOpen] = useState(false); // Wait, I should keep the dialog logic
  const [isProjectDialogInternalOpen, setIsProjectDialogInternalOpen] = useState(false);

  const deleteLead = async () => {
    if (!confirm("Are you sure you want to delete this lead? This action cannot be undone."))
      return;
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
        setNewTask({ title: "", dueDate: "", taskType: "Follow-up" });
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
        toast.success("Task purged");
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
        body: JSON.stringify({ documents }),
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

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-slate-300" />
      </div>
    );

  if (!lead)
    return (
      <div className="p-20 text-center text-slate-400 font-bold uppercase tracking-widest">
        Lead not found.
      </div>
    );

  return (
    <PageContainer>
      <LeadDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        lead={lead}
        onSuccess={(updated) => setLead(updated)}
        onDelete={deleteLead}
      />
      <ProjectDialog
        open={isProjectDialogInternalOpen}
        onOpenChange={setIsProjectDialogInternalOpen}
        lead={lead}
        siteVisitId={siteVisits.length > 0 ? siteVisits[0].id : null}
      />
      <TaskDocumentsDialog
        task={activeTaskDoc}
        open={!!activeTaskDoc}
        onOpenChange={(open) => !open && setActiveTaskDoc(null)}
        onUpdate={updateTaskDocs}
      />

      <PageHeader
        title={lead.name}
        description={`Recorded on ${new Date(lead.createdAt || "").toLocaleDateString()}`}
        actions={
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="rounded-full px-6"
              onClick={() => setIsEditDialogOpen(true)}
            >
              <Edit2 className="w-4 h-4 mr-2" /> Edit
            </Button>
            {lead.status !== "converted" && (
              <Button
                onClick={() => setIsProjectDialogInternalOpen(true)}
                disabled={isUpdating}
                className="rounded-full px-8 bg-zinc-900 text-white"
              >
                Standardize to Project
              </Button>
            )}
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-8 mt-6">
          <div className="flex items-center gap-2 text-zinc-900 font-bold">
            <Phone className="w-4 h-4 text-slate-300" />
            <span className="text-xs uppercase tracking-tight">{lead.phone}</span>
          </div>
          {lead.email && (
            <div className="flex items-center gap-2 text-zinc-900 font-bold">
              <Mail className="w-4 h-4 text-slate-300" />
              <span className="text-xs">{lead.email}</span>
            </div>
          )}
          <StatusBadge label={lead.status} variant="zinc" className="bg-slate-50 border-none" />
          <StatusBadge label={lead.source?.replace("_", " ") || "Referral"} variant="purple" />
        </div>
      </PageHeader>

      <div className="bg-white p-2 rounded-[32px] border border-slate-100 shadow-sm mt-8 flex flex-wrap gap-2">
        {(["new", "contacted", "qualified", "converted", "lost"] as Lead["status"][]).map((s) => (
          <button
            key={s}
            onClick={() => lead.status !== s && updateLead({ status: s })}
            disabled={lead.status === "converted" || lead.status === "lost"}
            className={cn(
              "flex-1 py-3 px-4 rounded-[24px] text-[10px] font-black uppercase tracking-[0.2em] transition-all",
              lead.status === s
                ? "bg-zinc-900 text-white shadow-xl scale-[1.02]"
                : "text-slate-400 hover:bg-slate-50"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-12">
        <div className="lg:col-span-2 space-y-8">
          <Card className="rounded-[40px] border border-slate-100 bg-white shadow-sm overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50 px-10 py-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400">
                  <MessageCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-zinc-900 tracking-tight">
                    Interaction Archive
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                    Chronology of client touchpoints
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-zinc-900"
                onClick={() => setShowLogForm(!showLogForm)}
              >
                {showLogForm ? "Cancel" : "Record Follow-up"}
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {showLogForm && (
                <div className="p-10 border-b border-slate-50 space-y-6 bg-slate-50/30 animate-in fade-in duration-500">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                        Summary
                      </Label>
                      <Input
                        className="rounded-2xl border-slate-100 bg-white h-12"
                        placeholder="Discussion essence..."
                        value={newLog.summary}
                        onChange={(e) => setNewLog({ ...newLog, summary: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                        Next Vector
                      </Label>
                      <Input
                        className="rounded-2xl border-slate-100 bg-white h-12"
                        placeholder="Agreed next action..."
                        value={newLog.next_step}
                        onChange={(e) => setNewLog({ ...newLog, next_step: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex gap-4 items-end">
                    <div className="flex-1 space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                        Follow-up Coordinate
                      </Label>
                      <Input
                        type="date"
                        className="rounded-2xl border-slate-100 bg-white h-12"
                        value={newLog.follow_up_date}
                        onChange={(e) => setNewLog({ ...newLog, follow_up_date: e.target.value })}
                      />
                    </div>
                    <Button
                      className="h-12 px-8 rounded-2xl bg-zinc-900 text-white font-bold uppercase text-[10px] tracking-widest"
                      onClick={addCallLog}
                      disabled={isUpdating}
                    >
                      Commit Log
                    </Button>
                  </div>
                </div>
              )}
              <div className="divide-y divide-slate-50">
                {callLogs.length === 0 && !showLogForm && (
                  <div className="p-20 text-center">
                    <MessageCircle className="w-12 h-12 text-slate-100 mx-auto mb-4" />
                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                      No communications recorded
                    </p>
                  </div>
                )}
                {callLogs.map((log) => (
                  <div key={log.id} className="p-10 hover:bg-slate-50/30 transition-colors">
                    <div className="flex justify-between items-start mb-6">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-3 py-1 rounded-full">
                        {new Date(log.date).toLocaleDateString()} &bull;{" "}
                        {new Date(log.date).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      <StatusBadge
                        label="Verified Artifact"
                        variant="zinc"
                        className="bg-transparent border-slate-100 text-[10px] font-black"
                      />
                    </div>
                    <p className="text-xl font-medium tracking-tight text-zinc-900 leading-relaxed mb-8">
                      {log.summary}
                    </p>
                    <div className="flex flex-wrap items-center gap-10">
                      <div className="space-y-2">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                          Agreed Trajectory
                        </p>
                        <div className="flex items-center gap-3 text-sm font-bold text-zinc-900">
                          <ArrowRightCircle className="w-5 h-5 text-zinc-900" />
                          {log.next_step}
                        </div>
                      </div>
                      {log.follow_up_date && (
                        <div className="space-y-2 border-l border-slate-100 pl-10">
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-300">
                            Scheduled Date
                          </p>
                          <div className="flex items-center gap-3 text-sm font-bold text-zinc-600">
                            <Calendar className="w-5 h-5 text-slate-300" />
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

          <Card className="rounded-[40px] border border-slate-100 bg-white shadow-sm overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50 px-10 py-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-zinc-900 tracking-tight">
                    Spatial Inquiries
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                    Physical inspections & measurements
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-zinc-900"
                asChild
              >
                <Link href={`/site-visit/new?leadId=${lead.id}`}>Initiate Survey</Link>
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-50">
                {siteVisits.length === 0 && (
                  <div className="p-20 text-center">
                    <MapPin className="w-12 h-12 text-slate-100 mx-auto mb-4" />
                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">
                      No spatial logs available
                    </p>
                  </div>
                )}
                {siteVisits.map((visit) => (
                  <div key={visit.id} className="p-10 hover:bg-slate-50/30 transition-colors group">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">
                          {new Date(visit.createdAt).toLocaleDateString()}
                        </div>
                        <h4 className="text-lg font-bold text-zinc-900 tracking-tight capitalize">
                          {visit.propertyInfo.type} &bull; {visit.propertyInfo.bhk} BHK
                        </h4>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2 flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5" /> {visit.propertyInfo.location}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <StatusBadge label="Snapshot" variant="zinc" />
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          asChild
                          className="rounded-full text-slate-300 hover:text-zinc-900 bg-white"
                        >
                          <Link href={`/site-visit/${visit.id}`}>
                            <Eye className="w-4 h-4" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-8">
          <Card className="rounded-[32px] border border-slate-100 bg-white shadow-sm overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50 p-6 bg-slate-50/30">
              <div className="flex items-center gap-3">
                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-900">
                  Next Actions
                </h4>
                <div className="px-2 py-0.5 rounded-full bg-zinc-900 text-white text-[9px] font-black uppercase tracking-wider">
                  {tasks.filter((t) => t.status !== "done").length} Pending
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                className="rounded-full hover:bg-zinc-900 hover:text-white"
                onClick={() => setShowTaskForm(!showTaskForm)}
              >
                <Plus className={cn("w-4 h-4 transition-transform", showTaskForm && "rotate-45")} />
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {showTaskForm && (
                <div className="p-6 border-b border-slate-50 space-y-6 bg-slate-50/20 animate-in fade-in duration-500">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">
                        Type
                      </Label>
                      <select
                        value={newTask.taskType}
                        onChange={(e) =>
                          setNewTask({
                            ...newTask,
                            taskType: e.target.value as
                              | "Follow-up"
                              | "Negotiation"
                              | "Quotation"
                              | "Site Visit"
                              | "Design",
                          })
                        }
                        className="w-full h-10 rounded-xl border-slate-100 bg-white text-[11px] font-bold uppercase px-3"
                      >
                        <option value="Follow-up">Follow-up</option>
                        <option value="Negotiation">Negotiation</option>
                        <option value="Quotation">Quotation</option>
                        <option value="Site Visit">Site Visit</option>
                        <option value="Design">Design</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[9px] font-black uppercase tracking-widest text-slate-400 ml-1">
                        Deadline
                      </Label>
                      <Input
                        type="date"
                        className="rounded-xl border-slate-100 h-10 text-[11px] font-bold"
                        value={newTask.dueDate}
                        onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <Input
                    placeholder="Objective..."
                    className="rounded-xl border-slate-100 h-12 text-sm font-bold"
                    value={newTask.title}
                    onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  />
                  <Button
                    className="w-full h-12 rounded-xl bg-zinc-900 text-white font-bold uppercase text-[10px] tracking-widest"
                    onClick={addTask}
                    disabled={isUpdating}
                  >
                    Commit Action
                  </Button>
                </div>
              )}
              <div className="divide-y divide-slate-50">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className={cn(
                      "group flex items-center justify-between p-6 transition-all border-l-4",
                      task.status === "done"
                        ? "border-emerald-500/20"
                        : "border-transparent hover:border-zinc-100"
                    )}
                  >
                    <div className="flex items-start gap-4 min-w-0 pr-4">
                      <button
                        onClick={() => toggleTaskStatus(task)}
                        className={cn(
                          "w-5 h-5 mt-0.5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all",
                          task.status === "done"
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "border-slate-100 hover:border-zinc-900"
                        )}
                      >
                        {task.status === "done" && <Check className="w-3.5 h-3.5" />}
                      </button>
                      <div className="flex flex-col min-w-0">
                        <span
                          className={cn(
                            "text-sm font-bold truncate tracking-tight transition-all",
                            task.status === "done" ? "text-slate-300 line-through" : "text-zinc-900"
                          )}
                        >
                          {task.title}
                        </span>
                        <div className="flex items-center gap-3 mt-1.5 font-bold text-[9px] uppercase tracking-widest">
                          <div className="text-zinc-900">{task.taskType}</div>
                          <div
                            className={cn(
                              "flex items-center gap-1",
                              new Date(task.dueDate) < new Date() && task.status !== "done"
                                ? "text-red-500"
                                : "text-slate-400"
                            )}
                          >
                            <Clock className="w-3 h-3" />
                            {new Date(task.dueDate).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="rounded-full text-slate-300 hover:text-zinc-900 bg-slate-50"
                        onClick={() => setActiveTaskDoc(task)}
                      >
                        <FileText className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="rounded-full text-slate-300 hover:text-red-500 bg-slate-50"
                        onClick={() => deleteTask(task.id)}
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {tasks.length === 0 && !showTaskForm && (
                  <div className="p-12 text-center bg-slate-50/10">
                    <ClipboardList className="w-10 h-10 text-slate-100 mx-auto mb-3" />
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-300">
                      Operational Vacuity
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[32px] border border-slate-100 bg-white shadow-sm overflow-hidden p-8">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-8">
              Lead Dossier
            </h4>
            <div className="space-y-8">
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-300 ml-1">
                  Context Artifact
                </Label>
                <p className="text-sm font-bold text-zinc-900 italic font-serif leading-relaxed px-4 py-3 bg-slate-50 rounded-2xl border border-slate-100">
                  &quot;{lead.notes || "No specific instructions curated for this perspective."}
                  &quot;
                </p>
              </div>
              <div className="space-y-2">
                <Label className="text-[9px] font-black uppercase tracking-widest text-slate-300 ml-1">
                  Identity Vector
                </Label>
                <div className="flex items-center gap-3 px-4 py-3 bg-white border border-slate-50 rounded-2xl shadow-sm">
                  <User className="w-4 h-4 text-slate-300" />
                  <p className="text-[11px] font-bold text-zinc-900 uppercase tracking-widest truncate">
                    {lead.name}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <DocumentSection
            documents={lead.documents || []}
            onUpdate={async (docs) => await updateLead({ documents: docs })}
            title="Curation of Artifacts"
            isUpdating={isUpdating}
          />
        </div>
      </div>
    </PageContainer>
  );
}
