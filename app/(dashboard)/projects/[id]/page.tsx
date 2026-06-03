"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Project, Task, TaskStatus, DocumentItem, Quotation, Payment, Transaction } from "@/types";
import { Button } from "shared";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/core";
import {
  User,
  Calendar,
  CheckCircle,
  Clock,
  Plus,
  LayoutList,
  DollarSign,
  FileText,
  CreditCard,
  ArrowUpRight,
  Package,
  Activity,
  ChevronRight,
  ShieldCheck,
  Loader2,
  Eye,
  Copy,
  Pencil,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { DocumentSection } from "@/components/documents/document-section";
import { TaskDocumentsDialog } from "@/components/tasks/task-documents-dialog";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [activeTaskDoc, setActiveTaskDoc] = useState<Task | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editName, setEditName] = useState("");
  const router = useRouter();

  const fetchTasks = async () => {
    const res = await fetch(`/api/tasks?entityId=${id}&entityType=project`);
    const data = await res.json();
    setTasks(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    const fetchProjectData = async () => {
      try {
        const [projRes, tasksRes, payRes, txRes] = await Promise.all([
          fetch(`/api/projects/${id}`),
          fetch(`/api/tasks?entityId=${id}&entityType=project`),
          fetch(`/api/payments?projectId=${id}`),
          fetch(`/api/transactions?projectId=${id}`),
        ]);
        const projectData = await projRes.json();
        const tasksData = await tasksRes.json();
        const payData = await payRes.json();
        const txData = await txRes.json();
        setProject(projectData);
        if (projectData) setEditName(projectData.name);
        setTasks(Array.isArray(tasksData) ? tasksData : []);
        setPayments(Array.isArray(payData) ? payData : []);
        setTransactions(Array.isArray(txData) ? txData : []);

        if (projectData) {
          const [projQuoteData, leadQuoteData] = await Promise.all([
            fetch(`/api/quotation?projectId=${id}`).then((r) => r.json()),
            projectData.leadId
              ? fetch(`/api/quotation?leadId=${projectData.leadId}`).then((r) => r.json())
              : Promise.resolve([]),
          ]);
          const allQuotes = [
            ...(Array.isArray(projQuoteData) ? projQuoteData : []),
            ...(Array.isArray(leadQuoteData) ? leadQuoteData : []),
          ];
          // Remove duplicates if any (by id)
          const seen = new Set();
          const uniqueQuotes = allQuotes.filter((q) => {
            if (seen.has(q.id)) return false;
            seen.add(q.id);
            return true;
          });
          setQuotations(uniqueQuotes);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchProjectData();
  }, [id]);

  const updateSubtaskStatus = async (taskId: string, subtaskId: string, status: TaskStatus) => {
    const tObj = tasks.find((t) => t.id === taskId);
    if (!tObj) return;

    const newSubtasks = tObj.subtasks?.map((s) => (s.id === subtaskId ? { ...s, status } : s));

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return { ...t, subtasks: newSubtasks };
        }
        return t;
      })
    );

    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityId: id,
          entityType: "project",
          subtasks: newSubtasks,
        }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const updateProjectDocs = async (documents: DocumentItem[]) => {
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documents }),
      });
      if (res.ok) {
        const updated = await res.json();
        setProject(updated);
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to update project documents");
    } finally {
      setIsUpdating(false);
    }
  };

  const updateTaskDocs = async (taskId: string, documents: DocumentItem[]) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entityId: id,
          entityType: "project",
          documents,
        }),
      });
      if (res.ok) {
        setTasks(tasks.map((t) => (t.id === taskId ? { ...t, documents } : t)));
        if (activeTaskDoc?.id === taskId) {
          setActiveTaskDoc({ ...activeTaskDoc, documents });
        }
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to update task documents");
    }
  };

  const handleSaveName = async () => {
    if (!project) return;
    setIsUpdating(true);
    try {
      const res = await fetch(`/api/projects/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName }),
      });
      if (res.ok) {
        setProject((prev) => (prev ? { ...prev, name: editName } : null));
        setIsEditingName(false);
        toast.success("Project identity updated");
      }
    } catch (e) {
      console.error(e);
      toast.error("Save failure");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleClone = async (original: Quotation, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Clone this quotation?")) return;

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const cloneData = { ...original } as any;
      delete cloneData.id;
      delete cloneData.PK;
      delete cloneData.SK;
      delete cloneData.createdAt;
      delete cloneData.updatedAt;
      delete cloneData.GSI1PK;
      delete cloneData.GSI1SK;
      const res = await fetch("/api/quotation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...cloneData,
          status: "draft",
        }),
      });

      if (res.ok) {
        const cloned = await res.json();
        setQuotations([cloned, ...quotations]);
        toast.success("Quotation cloned successfully");
      } else {
        toast.error("Clone operation failed");
      }
    } catch (e) {
      console.error(e);
      toast.error("Internal cloning error");
    }
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-[#5C6080]" />
      </div>
    );

  if (!project)
    return (
      <div className="p-20 text-center text-[#9498B8] font-black uppercase tracking-widest">
        Project Archive Vacuous.
      </div>
    );

  const approvedQuotes = quotations.filter((q) => q.status === "approved");

  const totalProjectValue = approvedQuotes.reduce((acc, q) => acc + (q.finalPrice || 0), 0);

  const totalVendorCost = approvedQuotes.reduce((acc, q) => {
    const quoteCost =
      q.lineItems?.reduce((itemAcc, item) => itemAcc + item.amount * item.quantity, 0) || 0;
    return acc + quoteCost;
  }, 0);

  const totalProfit = totalProjectValue - totalVendorCost;

  const daySequence = Math.max(
    1,
    Math.floor((Date.now() - new Date(project.createdAt).getTime()) / (1000 * 60 * 60 * 24))
  );

  const totalSubtasks = tasks.reduce((acc, t) => acc + (t.subtasks?.length || 0), 0);
  const completedSubtasks = tasks.reduce(
    (acc, t) => acc + (t.subtasks?.filter((s) => s.status === "done").length || 0),
    0
  );
  const progressPercent =
    totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  return (
    <PageContainer>
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/projects")}
          className="rounded-full text-[#9498B8] hover:text-[#F0F2FA] gap-2 mb-4 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-all" />
          <span className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
            Back to master
          </span>
        </Button>
        <PageHeader
          title={
            isEditingName ? (
              <div className="flex items-center gap-4">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="bg-transparent border-b-2 border-zinc-900 focus:outline-none text-2xl font-bold font-serif min-w-[300px]"
                  autoFocus
                />
              </div>
            ) : (
              <div
                className="flex items-center gap-4 group cursor-pointer"
                onClick={() => setIsEditingName(true)}
              >
                <span>{project.name}</span>
                <Pencil className="w-4 h-4 text-[#5C6080] opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            )
          }
          description="Comprehensive oversight and milestone tracking for client deliverables."
          actions={
            <div className="flex gap-3">
              {isEditingName ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditingName(false);
                      setEditName(project.name);
                    }}
                    className="rounded-full px-6"
                  >
                    Discard
                  </Button>
                  <Button
                    onClick={handleSaveName}
                    disabled={isUpdating}
                    className="rounded-full px-8 bg-zinc-900 shadow-lg shadow-zinc-200"
                  >
                    {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
                  </Button>
                </>
              ) : (
                <>
                  <Button variant="outline" asChild className="rounded-full px-6">
                    <Link href={`/payments/new?projectId=${project.id}`}>
                      <CreditCard className="w-4 h-4 mr-2" /> Process Payment
                    </Link>
                  </Button>
                  <Button
                    asChild
                    className="rounded-full px-8 bg-zinc-900 shadow-lg shadow-zinc-200"
                  >
                    <Link href={`/quotation/new?projectId=${project.id}`}>
                      <Plus className="w-4 h-4 mr-2" /> Create Quotation
                    </Link>
                  </Button>
                </>
              )}
            </div>
          }
        >
          <div className="flex flex-wrap items-center gap-6 mt-6">
            <div className="flex items-center gap-2 px-3 py-1 bg-[#212436] text-[10px] font-bold uppercase tracking-widest text-[#9498B8] rounded-full border border-[#2A2D3E]">
              <User className="w-3.5 h-3.5 opacity-70" />
              <span>Curator: {project.supervisorId}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-[#212436] text-[10px] font-bold uppercase tracking-widest text-[#9498B8] rounded-full border border-[#2A2D3E]">
              <Calendar className="w-3.5 h-3.5 opacity-70" />
              <span>Initiated on {new Date(project.createdAt).toLocaleDateString()}</span>
            </div>
            <StatusBadge
              label={project.status.replace("_", " ")}
              variant={project.status === "completed" ? "green" : "blue"}
            />
          </div>
        </PageHeader>
      </div>

      {/* Execution Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-10">
        {[
          {
            label: "Completion Progress",
            value: `${progressPercent}%`,
            icon: Activity,
            color: "bg-indigo-50 text-indigo-600",
          },
          {
            label: "Project Valuation",
            value: `₹${totalVendorCost.toLocaleString()}`,
            icon: Package,
            color: "bg-blue-50 text-blue-600",
          },
          {
            label: "Total Profit",
            value: `₹${totalProfit.toLocaleString()}`,
            icon: DollarSign,
            color: "bg-emerald-50 text-emerald-600",
          },
          {
            label: "Days Active",
            value: `${daySequence} Days`,
            icon: Clock,
            color: "bg-[#212436] text-[#9498B8]",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-[#1A1D2B] border border-[#2A2D3E] p-8 rounded-[32px] shadow-sm hover:shadow-md transition-all group relative overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div className={cn("p-3 rounded-2xl shadow-sm", stat.color)}>
                <stat.icon className="w-5 h-5" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-200 opacity-0 group-hover:opacity-100 transition-all translate-x-2 -translate-y-2" />
            </div>
            <div className="space-y-1 relative z-10">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#9498B8]">
                {stat.label}
              </p>
              <h4 className="text-2xl font-bold text-[#F0F2FA] tracking-tight leading-none">
                {stat.value}
              </h4>
            </div>
            {i === 3 && (
              <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#212436]">
                <div
                  className="h-full bg-indigo-500 rounded-r-full transition-all duration-1000"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mt-12">
        <div className="lg:col-span-2 space-y-8">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-[#F0F2FA] flex items-center gap-2">
              <Activity className="w-4 h-4 text-zinc-400" />
              Project Stages
            </h3>
            <Button size="icon-sm" onClick={() => setTaskDialogOpen(true)}>
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          <div className="space-y-6">
            {tasks.length === 0 && (
              <div className="bg-[#212436]/50 border-2 border-dashed border-[#2A2D3E] rounded-[48px] p-20 text-center flex flex-col items-center gap-6">
                <div className="w-20 h-20 bg-[#1A1D2B] shadow-xl flex items-center justify-center">
                  <LayoutList className="w-8 h-8 text-slate-200" />
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-bold text-[#F0F2FA] tracking-tight">
                    No tasks added yet
                  </p>
                  <p className="text-xs font-medium text-[#9498B8]">
                    Break down your project into distinct rooms and project stages.
                  </p>
                </div>
                <Button variant="outline" className="px-6">
                  Explore Frameworks
                </Button>
              </div>
            )}

            {tasks.map((task) => (
              <Card
                key={task.id}
                className="group rounded-[32px] overflow-hidden border-[#2A2D3E] shadow-sm"
              >
                <CardHeader className="bg-[#212436]/50 p-6 px-8 flex flex-row items-center justify-between">
                  <div className="flex flex-col">
                    <CardTitle className="text-base">{task.title}</CardTitle>
                    <CardDescription>
                      Due {new Date(task.dueDate).toLocaleDateString()}
                      {task.documents && task.documents.length > 0 && (
                        <span>&bull; {task.documents.length} Documents</span>
                      )}
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="bg-[#1A1D2B] shadow-sm"
                    onClick={() => setActiveTaskDoc(task)}
                  >
                    <FileText className="w-4 h-4" />
                  </Button>
                </CardHeader>
                <CardContent className="p-0">
                  <ul className="divide-y divide-slate-50">
                    {task.subtasks?.map((sub) => (
                      <li
                        key={sub.id}
                        className="flex items-center justify-between p-6 hover:bg-[#212436]/30 transition-all border-l-4 border-transparent hover:border-zinc-900"
                      >
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() =>
                              updateSubtaskStatus(
                                task.id,
                                sub.id,
                                sub.status === "done" ? "open" : "done"
                              )
                            }
                            className={cn(
                              "w-6 h-6 rounded-xl border-2 flex items-center justify-center transition-all",
                              sub.status === "done"
                                ? "bg-emerald-500 border-emerald-500 text-white shadow-lg"
                                : "border-[#2A2D3E] hover:border-zinc-900"
                            )}
                          >
                            {sub.status === "done" ? (
                              <CheckCircle className="w-4 h-4" />
                            ) : (
                              <div className="w-1.5 h-1.5 rounded-full bg-slate-100" />
                            )}
                          </button>
                          <span
                            className={cn(
                              "text-sm font-bold tracking-tight",
                              sub.status === "done"
                                ? "text-[#5C6080] line-through"
                                : "text-[#F0F2FA]"
                            )}
                          >
                            {sub.title}
                          </span>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="rounded-full opacity-0 group-hover:opacity-100 transition-all text-[#5C6080] hover:text-[#F0F2FA] shrink-0"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </li>
                    ))}
                    <li className="px-8 py-4 bg-[#212436]/20">
                      <button className="text-[10px] font-black uppercase tracking-[0.2em] text-[#F0F2FA] flex items-center gap-2 hover:translate-x-2 transition-transform">
                        <Plus className="w-3.5 h-3.5" /> Append Action Point
                      </button>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-8">
          <Card className="p-8 border border-[#2A2D3E] bg-[#1A1D2B] shadow-sm relative overflow-hidden group rounded-[32px]">
            <CardHeader className="p-0 mb-8 relative z-10">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">
                Project Activity
              </h4>
              <h3 className="text-xl font-bold tracking-tight mt-2">Activity Feed</h3>
            </CardHeader>
            <CardContent className="p-0 space-y-8 relative z-10">
              {[
                { title: "Material curation requested", user: "Ravi S.", time: "2h ago" },
                { title: "Standard audit completed", user: "Priya D.", time: "5h ago" },
                { title: "Project stage completed", user: "Hitesh G.", time: "Yesterday" },
              ].map((update, i) => (
                <div key={i} className="flex gap-4 group/item cursor-pointer">
                  <div className="w-1 h-8 bg-slate-100 rounded-full group-hover/item:bg-zinc-900 transition-all duration-300 shrink-0" />
                  <div>
                    <p className="text-xs font-bold leading-tight group-hover/item:translate-x-1 transition-all text-[#F0F2FA]">
                      {update.title}
                    </p>
                    <p className="text-[9px] font-bold text-[#9498B8] uppercase tracking-widest mt-1">
                      {update.user} &bull; {update.time}
                    </p>
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                className="w-full rounded-2xl border-[#2A2D3E] bg-transparent text-[#F0F2FA] text-[10px] font-bold uppercase tracking-widest h-10 hover:bg-[#212436]"
              >
                Full Log Sequence
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-[32px] overflow-hidden border-[#2A2D3E] shadow-sm">
            <CardHeader>
              <div className="flex flex-col">
                <CardTitle className="text-base text-[#F0F2FA]">Payment History</CardTitle>
                <CardDescription>Capital Flow</CardDescription>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-zinc-50 flex items-center justify-center text-zinc-400">
                <DollarSign className="w-5 h-5" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-50">
                {payments.length === 0 && (
                  <div className="p-12 text-center text-[#5C6080] text-[10px] font-bold uppercase tracking-widest italic">
                    Inventory empty
                  </div>
                )}
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="p-6 flex items-center justify-between hover:bg-[#212436]/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm">
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-[#F0F2FA]">{p.milestone} Unit</p>
                        <p className="text-[10px] font-black text-[#9498B8] uppercase tracking-tighter">
                          ₹{p.amount?.toLocaleString()} &bull; {p.status}
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-200" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[32px] overflow-hidden border-[#2A2D3E] shadow-sm">
            <CardHeader>
              <div className="flex flex-col">
                <CardTitle className="text-base">Quotations</CardTitle>
                <CardDescription>Price List Archive</CardDescription>
              </div>
              <div className="w-10 h-10 rounded-2xl bg-zinc-50 flex items-center justify-center text-zinc-400">
                <FileText className="w-5 h-5" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-50">
                {quotations.map((q) => (
                  <div
                    key={q.id}
                    className="p-6 flex items-center justify-between group hover:bg-[#212436]/50 transition-colors"
                  >
                    <div className="flex items-center gap-3 text-[#F0F2FA]">
                      <Package className="w-5 h-5 text-[#5C6080] group-hover:text-[#F0F2FA] transition-colors" />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold underline hover:text-zinc-600 transition-colors">
                            Version {q.version}.0
                          </p>
                        </div>
                        <p className="text-[10px] font-black text-[#9498B8] uppercase tracking-tighter">
                          ₹{q.finalPrice?.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge
                        dot={false}
                        label={q.status.replace("_", " ")}
                        variant={
                          q.status === "approved"
                            ? "green"
                            : q.status === "rejected"
                              ? "red"
                              : q.status === "draft"
                                ? "blue"
                                : q.status === "on_hold"
                                  ? "yellow"
                                  : "zinc"
                        }
                        className="h-6"
                      />
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="rounded-full bg-[#1A1D2B] shadow-sm opacity-0 group-hover:opacity-100 transition-all"
                          onClick={(e) => handleClone(q, e)}
                        >
                          <Copy className="w-3.5 h-3.5 text-[#9498B8] hover:text-[#F0F2FA]" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          asChild
                          className="rounded-full bg-[#1A1D2B] shadow-sm opacity-0 group-hover:opacity-100 transition-all"
                          onClick={(e: React.MouseEvent) => e.stopPropagation()}
                        >
                          <Link href={`/quotation/new?id=${q.id}`}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          asChild
                          className="rounded-full bg-[#1A1D2B] shadow-sm"
                        >
                          <Link href={`/quotation/${q.id}`}>
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Project Transactions */}
          <Card className="rounded-[32px] overflow-hidden border-[#2A2D3E] shadow-sm">
            <CardHeader>
              <div className="flex flex-col">
                <CardTitle className="text-base text-[#F0F2FA]">Project Expenses</CardTitle>
                <CardDescription>Linked transactions</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8] hover:text-[#F0F2FA]"
                onClick={() => (window.location.href = `/finance?projectId=${project.id}`)}
              >
                View All
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-[#2A2D3E]">
                {transactions.length === 0 && (
                  <div className="p-10 text-center text-[#5C6080] text-[10px] font-bold uppercase tracking-widest">
                    No linked transactions
                  </div>
                )}
                {transactions.slice(0, 5).map((tx) => (
                  <div
                    key={tx.id}
                    className="p-4 flex items-center justify-between hover:bg-[#212436]/50 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#F0F2FA]">{tx.subCategory}</p>
                      <p className="text-[10px] font-black text-[#9498B8] uppercase tracking-tighter">
                        {tx.category} &bull; {tx.date}
                      </p>
                    </div>
                    <span
                      className={`text-sm font-bold ${tx.type === "income" ? "text-emerald-400" : "text-red-400"}`}
                    >
                      {tx.type === "income" ? "+" : "-"}₹{tx.amount?.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <DocumentSection
            documents={project.documents || []}
            onUpdate={updateProjectDocs}
            title="Documents"
            isUpdating={isUpdating}
          />
        </div>
      </div>

      <TaskDialog
        open={taskDialogOpen}
        onOpenChange={setTaskDialogOpen}
        entityId={id as string}
        entityType="project"
        onSuccess={fetchTasks}
      />
      <TaskDocumentsDialog
        task={activeTaskDoc}
        open={!!activeTaskDoc}
        onOpenChange={(open) => !open && setActiveTaskDoc(null)}
        onUpdate={updateTaskDocs}
      />
    </PageContainer>
  );
}
