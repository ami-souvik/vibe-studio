"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Project, Task, TaskStatus, DocumentItem, Quotation, Payment, Transaction } from "@/types";
import { Button, PageLayout } from "shared";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/core";
import {
  User,
  Calendar,
  CheckCircle,
  Clock,
  Plus,
  DollarSign,
  FileText,
  CreditCard,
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
import { DetailPageSkeleton } from "@/components/ui/skeleton";
import Link from "next/link";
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
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, subtasks: newSubtasks } : t)));
    try {
      await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entityId: id, entityType: "project", subtasks: newSubtasks }),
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
      if (res.ok) setProject(await res.json());
    } catch (e) {
      console.error(e);
      toast.error("Failed to update documents");
    } finally {
      setIsUpdating(false);
    }
  };

  const updateTaskDocs = async (taskId: string, documents: DocumentItem[]) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entityId: id, entityType: "project", documents }),
      });
      if (res.ok) {
        setTasks(tasks.map((t) => (t.id === taskId ? { ...t, documents } : t)));
        if (activeTaskDoc?.id === taskId) setActiveTaskDoc({ ...activeTaskDoc, documents });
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
        toast.success("Project name updated");
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to save");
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
        body: JSON.stringify({ ...cloneData, status: "draft" }),
      });
      if (res.ok) {
        setQuotations([await res.json(), ...quotations]);
        toast.success("Quotation cloned");
      } else {
        toast.error("Clone failed");
      }
    } catch (e) {
      console.error(e);
      toast.error("Error cloning quotation");
    }
  };

  if (loading) return <DetailPageSkeleton />;

  if (!project)
    return (
      <div className="p-20 text-center border-2 border-dashed rounded-[32px] bg-slate-50 m-6">
        <h2 className="text-xl font-bold text-slate-400">Project not found</h2>
        <Button variant="link" onClick={() => router.push("/projects")} className="mt-4">
          Back to Projects
        </Button>
      </div>
    );

  const approvedQuotes = quotations.filter((q) => q.status === "approved");
  const totalProjectValue = approvedQuotes.reduce((acc, q) => acc + (q.finalPrice || 0), 0);
  const totalVendorCost = approvedQuotes.reduce((acc, q) => {
    return acc + (q.lineItems?.reduce((s, item) => s + item.amount * item.quantity, 0) || 0);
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
    <PageLayout
      title={
        isEditingName ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="bg-transparent border-b-2 border-zinc-900 focus:outline-none text-2xl font-bold min-w-[260px]"
            autoFocus
          />
        ) : (
          <span
            className="flex items-center gap-3 group cursor-pointer"
            onClick={() => setIsEditingName(true)}
          >
            {project.name}
            <Pencil className="size-4 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </span>
        )
      }
      description={`Created on ${new Date(project.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`}
      actions={
        <div className="flex flex-wrap gap-2">
          {isEditingName ? (
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setIsEditingName(false);
                  setEditName(project.name);
                }}
              >
                Discard
              </Button>
              <Button size="sm" onClick={handleSaveName} disabled={isUpdating}>
                {isUpdating ? <Loader2 className="size-4 animate-spin" /> : "Save"}
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={() => router.push("/projects")}>
                <ArrowLeft className="size-4" /> Back
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href={`/payments/new?projectId=${project.id}`}>
                  <CreditCard className="size-4" /> Payment
                </Link>
              </Button>
              <Button size="sm" asChild>
                <Link href={`/quotation/new?projectId=${project.id}`}>
                  <Plus className="size-4" /> Quotation
                </Link>
              </Button>
            </>
          )}
        </div>
      }
    >
      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-3 pb-6">
        {project.supervisorId && (
          <div className="flex items-center gap-1.5 text-sm text-slate-500">
            <User className="size-4 text-slate-400" />
            <span>{project.supervisorId}</span>
          </div>
        )}
        <div className="flex items-center gap-1.5 text-sm text-slate-500">
          <Calendar className="size-4 text-slate-400" />
          <span>
            {new Date(project.createdAt).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>
        <StatusBadge
          label={project.status.replace("_", " ")}
          variant={
            project.status === "completed"
              ? "green"
              : project.status === "in_progress"
                ? "purple"
                : "blue"
          }
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardHeader className="pb-0 p-4">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Activity className="size-3.5" /> Progress
            </span>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <p className="text-xl font-bold text-zinc-800">{progressPercent}%</p>
            <div className="mt-2 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-zinc-900 rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-0 p-4">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Package className="size-3.5" /> Project Value
            </span>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <p className="text-xl font-bold text-zinc-800">₹{totalVendorCost.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-0 p-4">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <DollarSign className="size-3.5" /> Profit
            </span>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <p
              className={cn(
                "text-xl font-bold",
                totalProfit >= 0 ? "text-green-600" : "text-red-500"
              )}
            >
              ₹{totalProfit.toLocaleString()}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-0 p-4">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
              <Clock className="size-3.5" /> Days Active
            </span>
          </CardHeader>
          <CardContent className="p-4 pt-1">
            <p className="text-xl font-bold text-zinc-800">{daySequence}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tasks — left 2/3 */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-semibold text-zinc-700 flex items-center gap-2">
              <Activity className="size-4 text-slate-400" />
              Project Tasks
            </h3>
            <Button size="icon-sm" onClick={() => setTaskDialogOpen(true)}>
              <Plus className="size-4" />
            </Button>
          </div>

          {tasks.length === 0 && (
            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-16 text-center">
              <p className="text-sm font-medium text-slate-400">No tasks added yet</p>
              <p className="text-xs text-slate-400 mt-1">
                Break down your project into stages and action items.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setTaskDialogOpen(true)}
              >
                Add Task
              </Button>
            </div>
          )}

          {tasks.map((task) => (
            <Card key={task.id} className="overflow-hidden">
              <CardHeader className="bg-slate-50 border-b border-slate-100 p-4 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-sm font-semibold text-zinc-800">
                    {task.title}
                  </CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Due{" "}
                    {new Date(task.dueDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                    {task.documents && task.documents.length > 0 && (
                      <span> · {task.documents.length} files</span>
                    )}
                  </CardDescription>
                </div>
                <Button variant="outline" size="icon-sm" onClick={() => setActiveTaskDoc(task)}>
                  <FileText className="size-4" />
                </Button>
              </CardHeader>
              <CardContent className="p-0">
                <ul className="divide-y divide-slate-50">
                  {task.subtasks?.map((sub) => (
                    <li
                      key={sub.id}
                      className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() =>
                            updateSubtaskStatus(
                              task.id,
                              sub.id,
                              sub.status === "done" ? "open" : "done"
                            )
                          }
                          className={cn(
                            "w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all shrink-0",
                            sub.status === "done"
                              ? "bg-green-500 border-green-500 text-white"
                              : "border-slate-300 hover:border-zinc-800"
                          )}
                        >
                          {sub.status === "done" && <CheckCircle className="size-3.5" />}
                        </button>
                        <span
                          className={cn(
                            "text-sm",
                            sub.status === "done"
                              ? "line-through text-slate-400"
                              : "text-zinc-700 font-medium"
                          )}
                        >
                          {sub.title}
                        </span>
                      </div>
                      <ChevronRight className="size-4 text-slate-300" />
                    </li>
                  ))}
                  <li className="px-4 py-3">
                    <button className="text-xs font-medium text-slate-400 flex items-center gap-1.5 hover:text-zinc-700 transition-colors">
                      <Plus className="size-3.5" /> Add subtask
                    </button>
                  </li>
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Sidebar — right 1/3 */}
        <div className="space-y-6">
          {/* Payments */}
          <Card>
            <CardHeader className="pb-3">
              <div>
                <CardTitle className="text-sm font-semibold text-zinc-800">Payments</CardTitle>
                <CardDescription>Payment history</CardDescription>
              </div>
              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-slate-500" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {payments.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">No payments recorded</p>
              ) : (
                <div className="divide-y divide-slate-50">
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      className="px-4 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-green-50 flex items-center justify-center">
                          <ShieldCheck className="size-4 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-zinc-800">{p.milestone}</p>
                          <p className="text-xs text-slate-400">
                            ₹{p.amount?.toLocaleString()} · {p.status}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-slate-300" />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quotations */}
          <Card>
            <CardHeader className="pb-3">
              <div>
                <CardTitle className="text-sm font-semibold text-zinc-800">Quotations</CardTitle>
                <CardDescription>
                  {quotations.length} version{quotations.length !== 1 ? "s" : ""}
                </CardDescription>
              </div>
              <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                <FileText className="w-4 h-4 text-slate-500" />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {quotations.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">No quotations yet</p>
              ) : (
                <div className="divide-y divide-slate-50">
                  {quotations.map((q) => (
                    <div
                      key={q.id}
                      className="px-4 py-3 flex items-center justify-between group hover:bg-slate-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Package className="w-4 h-4 text-slate-400" />
                        <div>
                          <p className="text-sm font-medium text-zinc-800">v{q.version}.0</p>
                          <p className="text-xs text-slate-400">
                            ₹{q.finalPrice?.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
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
                        />
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                          <Button variant="ghost" size="icon-sm" onClick={(e) => handleClone(q, e)}>
                            <Copy className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            asChild
                            onClick={(e: React.MouseEvent) => e.stopPropagation()}
                          >
                            <Link href={`/quotation/new?id=${q.id}`}>
                              <Pencil className="w-3.5 h-3.5" />
                            </Link>
                          </Button>
                          <Button variant="ghost" size="icon-sm" asChild>
                            <Link href={`/quotation/${q.id}`}>
                              <Eye className="w-3.5 h-3.5" />
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Project Transactions */}
          <Card>
            <CardHeader className="pb-3">
              <div>
                <CardTitle className="text-sm font-semibold text-zinc-800">Expenses</CardTitle>
                <CardDescription>Linked transactions</CardDescription>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs text-slate-500"
                onClick={() => router.push(`/finance?projectId=${project.id}`)}
              >
                View All
              </Button>
            </CardHeader>
            <CardContent className="p-0">
              {transactions.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">No linked transactions</p>
              ) : (
                <div className="divide-y divide-slate-50">
                  {transactions.slice(0, 5).map((tx) => (
                    <div
                      key={tx.id}
                      className="px-4 py-3 flex items-center justify-between hover:bg-slate-50 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-zinc-800">{tx.subCategory}</p>
                        <p className="text-xs text-slate-400">
                          {tx.category} ·{" "}
                          {new Date(tx.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "text-sm font-semibold",
                          tx.type === "income" ? "text-green-600" : "text-zinc-800"
                        )}
                      >
                        {tx.type === "income" ? "+" : "−"}₹{tx.amount?.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Documents */}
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
    </PageLayout>
  );
}
