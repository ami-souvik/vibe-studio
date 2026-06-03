"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Lead, CallLog, Task, SiteVisitDraft, Quotation } from "@/types";
import { Button, PageLayout } from "shared";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Input,
  Label,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/core";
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
import Link from "next/link";
import { StatusBadge } from "@/components/dashboard/status-badge";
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

  if (loading)
    return (
      <div className="flex-1 flex items-center justify-center bg-[#0C0E14]">
        <Loader2 className="h-8 w-8 animate-spin text-[#5C6080]" />
      </div>
    );

  if (!lead)
    return (
      <div className="flex-1 flex items-center justify-center bg-[#0C0E14]">
        <p className="text-[#9498B8] font-bold uppercase tracking-widest text-sm">
          Lead not found.
        </p>
      </div>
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
        description={`Recorded on ${new Date(lead.createdAt || "").toLocaleDateString()}`}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full px-4"
              onClick={() => router.back()}
            >
              <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
            </Button>
            {lead.status !== "rejected" && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-full px-4"
                onClick={() => setIsEditDialogOpen(true)}
              >
                <Edit2 className="w-4 h-4 mr-1.5" /> Edit
              </Button>
            )}
            {lead.status === "rejected" && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-full px-4"
                onClick={() => setIsRevertDialogOpen(true)}
                disabled={isUpdating}
              >
                <ArrowRightCircle className="w-4 h-4 mr-1.5 rotate-180" /> Revert
              </Button>
            )}
            {lead.status === "converted" && lead.projectId && (
              <Button
                size="sm"
                variant="outline"
                className="rounded-full px-6 text-emerald-400 border-emerald-800 hover:bg-emerald-950"
                onClick={() => router.push(`/projects/${lead.projectId}`)}
              >
                View Project →
              </Button>
            )}
            {lead.status !== "converted" && lead.status !== "rejected" && (
              <Button
                size="sm"
                onClick={() => setIsProjectDialogOpen(true)}
                disabled={isUpdating}
                className="rounded-full px-6"
              >
                Initiate Project
              </Button>
            )}
            {lead.status !== "rejected" && lead.status !== "converted" && (
              <Button
                variant="outline"
                size="sm"
                className="rounded-full px-4 text-red-400 border-red-800 hover:text-red-300 hover:bg-red-950"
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
        <div className="flex flex-wrap items-center gap-6 mb-8 pb-6 border-b border-[#2A2D3E]">
          <div className="flex items-center gap-2 text-[#F0F2FA]">
            <Phone className="w-4 h-4 text-[#5C6080]" />
            <span className="text-sm font-bold">{lead.phone}</span>
          </div>
          {lead.email && (
            <div className="flex items-center gap-2 text-[#F0F2FA]">
              <Mail className="w-4 h-4 text-[#5C6080]" />
              <span className="text-sm">{lead.email}</span>
            </div>
          )}
          {lead.location && (
            <div className="flex items-center gap-2 text-[#9498B8]">
              <MapPin className="w-4 h-4 text-[#5C6080]" />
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
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column — interactions, site visits, quotations */}
          <div className="lg:col-span-2 space-y-6">
            {/* Interaction Archive */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-sm bg-[#1A1D2B] border border-[#2A2D3E] flex items-center justify-center text-[#5C6080]">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <CardTitle>Interaction Archive</CardTitle>
                    <CardDescription>Chronology of client touchpoints</CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8] hover:text-[#F0F2FA]"
                  onClick={() => setShowLogForm(!showLogForm)}
                >
                  {showLogForm ? "Cancel" : "Record Follow-up"}
                </Button>
              </CardHeader>
              <CardContent>
                {showLogForm && (
                  <div className="space-y-4 mb-6 p-4 bg-[#1A1D2B] rounded-xl border border-[#2A2D3E]">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Summary</Label>
                        <Input
                          placeholder="Discussion essence..."
                          value={newLog.summary}
                          onChange={(e) => setNewLog({ ...newLog, summary: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Next Agenda</Label>
                        <Input
                          placeholder="Agreed next action..."
                          value={newLog.next_step}
                          onChange={(e) => setNewLog({ ...newLog, next_step: e.target.value })}
                        />
                      </div>
                    </div>
                    <div className="flex gap-4 items-end">
                      <div className="flex-1 space-y-2">
                        <Label>Follow-up Date</Label>
                        <Input
                          type="date"
                          value={newLog.follow_up_date}
                          onChange={(e) => setNewLog({ ...newLog, follow_up_date: e.target.value })}
                        />
                      </div>
                      <Button onClick={addCallLog} disabled={isUpdating}>
                        {isUpdating ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          "Create interaction"
                        )}
                      </Button>
                    </div>
                  </div>
                )}
                <div className="divide-y divide-[#2A2D3E]">
                  {callLogs.length === 0 && !showLogForm && (
                    <div className="py-16 text-center">
                      <MessageCircle className="w-10 h-10 text-[#2A2D3E] mx-auto mb-3" />
                      <p className="text-[10px] font-bold text-[#5C6080] uppercase tracking-widest">
                        No communications recorded
                      </p>
                    </div>
                  )}
                  {callLogs.map((log) => (
                    <div key={log.id} className="p-6 hover:bg-[#212436]/30 transition-colors">
                      <div className="flex justify-between items-start mb-4">
                        <div className="text-[10px] font-bold text-[#9498B8] uppercase tracking-widest bg-[#212436] px-3 py-1 rounded-full">
                          {new Date(log.date).toLocaleDateString()} &bull;{" "}
                          {new Date(log.date).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                        <StatusBadge
                          label="Verified Artifact"
                          variant="zinc"
                          className="bg-transparent border-[#2A2D3E] text-[10px] font-black"
                        />
                      </div>
                      <p className="text-base font-medium tracking-tight text-[#F0F2FA] leading-relaxed mb-4">
                        {log.summary}
                      </p>
                      <div className="flex flex-wrap items-center gap-8">
                        <div className="space-y-1">
                          <p className="text-[10px] font-black uppercase tracking-widest text-[#5C6080]">
                            Agreed Trajectory
                          </p>
                          <div className="flex items-center gap-2 text-sm font-bold text-[#F0F2FA]">
                            <ArrowRightCircle className="w-4 h-4 text-[#9498B8]" />
                            {log.next_step}
                          </div>
                        </div>
                        {log.follow_up_date && (
                          <div className="space-y-1 border-l border-[#2A2D3E] pl-8">
                            <p className="text-[10px] font-black uppercase tracking-widest text-[#5C6080]">
                              Scheduled Date
                            </p>
                            <div className="flex items-center gap-2 text-sm font-bold text-[#9498B8]">
                              <Calendar className="w-4 h-4 text-[#5C6080]" />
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

            {/* Property Surveys */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-sm bg-[#1A1D2B] border border-[#2A2D3E] flex items-center justify-center text-[#5C6080]">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <CardTitle>Property Surveys</CardTitle>
                    <CardDescription>Physical inspections & measurements</CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8] hover:text-[#F0F2FA]"
                  asChild
                >
                  <Link href={`/site-visit/new?leadId=${lead.id}`}>+ Create</Link>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-[#2A2D3E]">
                  {siteVisits.length === 0 && (
                    <div className="py-16 text-center">
                      <MapPin className="w-10 h-10 text-[#2A2D3E] mx-auto mb-3" />
                      <p className="text-[10px] font-bold text-[#5C6080] uppercase tracking-widest">
                        No spatial logs available
                      </p>
                    </div>
                  )}
                  {siteVisits.map((visit) => (
                    <div
                      key={visit.id}
                      className="p-6 hover:bg-[#212436]/30 transition-colors group"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-[10px] font-bold text-[#9498B8] uppercase tracking-widest mb-2">
                            {new Date(visit.createdAt).toLocaleDateString()}
                          </div>
                          <h4 className="text-base font-bold text-[#F0F2FA] tracking-tight capitalize">
                            {visit.propertyInfo.type} &bull; {visit.propertyInfo.bhk} BHK
                          </h4>
                          <p className="text-xs font-bold text-[#9498B8] uppercase tracking-widest mt-1 flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5" /> {visit.propertyInfo.location}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <StatusBadge label="Snapshot" variant="zinc" />
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            asChild
                            className="rounded-full text-[#5C6080] hover:text-[#F0F2FA] bg-[#1A1D2B]"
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

            {/* Quotations */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-sm bg-[#1A1D2B] border border-[#2A2D3E] flex items-center justify-center text-[#5C6080]">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <CardTitle>Estimations & Quotes</CardTitle>
                    <CardDescription>Financial blueprints for the space</CardDescription>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8] hover:text-[#F0F2FA]"
                  asChild
                >
                  <Link href={`/quotation/new?leadId=${lead.id}`}>+ Generate</Link>
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-[#2A2D3E]">
                  {quotations.length === 0 && (
                    <div className="py-16 text-center">
                      <FileText className="w-10 h-10 text-[#2A2D3E] mx-auto mb-3" />
                      <p className="text-[10px] font-bold text-[#5C6080] uppercase tracking-widest">
                        No estimations released
                      </p>
                    </div>
                  )}
                  {quotations.map((quote) => (
                    <div
                      key={quote.id}
                      className="p-6 hover:bg-[#212436]/30 transition-colors group"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="text-[10px] font-bold text-[#9498B8] uppercase tracking-widest mb-2">
                            {new Date(quote.createdAt).toLocaleDateString()} &bull; v{quote.version}
                          </div>
                          <h4 className="text-base font-bold text-[#F0F2FA] tracking-tight">
                            ₹{quote.finalPrice?.toLocaleString()}
                          </h4>
                          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] mt-1">
                            ID: E-{quote.id.slice(-6).toUpperCase()}
                          </p>
                        </div>
                        <div className="flex gap-2">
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
                            variant="ghost"
                            size="icon-sm"
                            asChild
                            className="rounded-full text-[#5C6080] hover:text-[#F0F2FA] bg-[#1A1D2B]"
                            onClick={(e: React.MouseEvent) => e.stopPropagation()}
                          >
                            <Link href={`/quotation/new?id=${quote.id}`}>
                              <Pencil className="w-4 h-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            asChild
                            className="rounded-full text-[#5C6080] hover:text-[#F0F2FA] bg-[#1A1D2B]"
                          >
                            <Link href={`/quotation/${quote.id}`}>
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

          {/* Right column — tasks, documents */}
          <div className="space-y-6">
            {/* Next Actions */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <CardTitle>Next Actions</CardTitle>
                  <div className="px-2 py-0.5 rounded-full bg-[#212436] text-[#9498B8] text-[9px] font-black uppercase tracking-wider">
                    {tasks.filter((t) => t.status !== "done").length} Pending
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="rounded-full hover:bg-[#212436]"
                  onClick={() => setShowTaskForm(!showTaskForm)}
                >
                  <Plus
                    className={cn("w-4 h-4 transition-transform", showTaskForm && "rotate-45")}
                  />
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                {showTaskForm && (
                  <div className="p-4 border-b border-[#2A2D3E] space-y-4 bg-[#212436]/20 animate-in fade-in duration-300">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-2">
                        <Label>Type</Label>
                        <Select
                          value={newTask.taskType}
                          onValueChange={(val) =>
                            setNewTask({ ...newTask, taskType: val as typeof newTask.taskType })
                          }
                        >
                          <SelectTrigger className="h-9 text-xs">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Follow-up">Follow-up</SelectItem>
                            <SelectItem value="Negotiation">Negotiation</SelectItem>
                            <SelectItem value="Quotation">Quotation</SelectItem>
                            <SelectItem value="Site Visit">Site Visit</SelectItem>
                            <SelectItem value="Design">Design</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Deadline</Label>
                        <Input
                          type="date"
                          className="h-9 text-xs"
                          value={newTask.dueDate}
                          onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                        />
                      </div>
                    </div>
                    <Input
                      placeholder="Objective..."
                      value={newTask.title}
                      onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                    />
                    <Button className="w-full" size="sm" onClick={addTask} disabled={isUpdating}>
                      {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Action"}
                    </Button>
                  </div>
                )}
                <div className="divide-y divide-[#2A2D3E]">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className={cn(
                        "group flex items-center justify-between p-4 transition-all border-l-2",
                        task.status === "done"
                          ? "border-emerald-500/30"
                          : "border-transparent hover:border-[#2A2D3E]"
                      )}
                    >
                      <div className="flex items-start gap-3 min-w-0 pr-3">
                        <button
                          onClick={() => toggleTaskStatus(task)}
                          className={cn(
                            "w-5 h-5 mt-0.5 rounded-lg border-2 flex items-center justify-center shrink-0 transition-all",
                            task.status === "done"
                              ? "bg-emerald-500 border-emerald-500 text-white"
                              : "border-[#2A2D3E] hover:border-[#5C6080]"
                          )}
                        >
                          {task.status === "done" && <Check className="w-3 h-3" />}
                        </button>
                        <div className="flex flex-col min-w-0">
                          <span
                            className={cn(
                              "text-sm font-bold truncate tracking-tight transition-all",
                              task.status === "done"
                                ? "text-[#5C6080] line-through"
                                : "text-[#F0F2FA]"
                            )}
                          >
                            {task.title}
                          </span>
                          <div className="flex items-center gap-2 mt-1 font-bold text-[9px] uppercase tracking-widest">
                            <span className="text-[#9498B8]">{task.taskType}</span>
                            <span
                              className={cn(
                                "flex items-center gap-1",
                                new Date(task.dueDate) < new Date() && task.status !== "done"
                                  ? "text-red-400"
                                  : "text-[#5C6080]"
                              )}
                            >
                              <Clock className="w-3 h-3" />
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="rounded-full text-[#5C6080] hover:text-[#F0F2FA] bg-[#212436]"
                          onClick={() => setActiveTaskDoc(task)}
                        >
                          <FileText className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="rounded-full text-[#5C6080] hover:text-red-400 bg-[#212436]"
                          onClick={() => deleteTask(task.id)}
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {tasks.length === 0 && !showTaskForm && (
                    <div className="py-12 text-center">
                      <ClipboardList className="w-8 h-8 text-[#2A2D3E] mx-auto mb-3" />
                      <p className="text-[9px] font-black uppercase tracking-widest text-[#5C6080]">
                        No pending actions
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <DocumentSection
              documents={lead.documents || []}
              onUpdate={async (docs) => await updateLead({ documents: docs })}
              title="Related Documents"
              isUpdating={isUpdating}
            />
          </div>
        </div>
      </PageLayout>
    </>
  );
}
