"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Project, Task, TaskStatus, DocumentItem, Quotation, Payment, Transaction } from "@/types";
import { Button, PageLayout } from "shared";
import { Section, SectionHeader, SectionContent, Input } from "@/components/ui/core";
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
          setQuotations(
            allQuotes.filter((q) => {
              if (seen.has(q.id)) return false;
              seen.add(q.id);
              return true;
            })
          );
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
      <div className="flex-1 flex items-center justify-center bg-black">
        <p className="text-[#9498B8] font-bold uppercase tracking-widest text-sm">
          Project not found.
        </p>
      </div>
    );

  const approvedQuotes = quotations.filter((q) => q.status === "approved");
  const totalProjectValue = approvedQuotes.reduce((acc, q) => acc + (q.finalPrice || 0), 0);
  const totalVendorCost = approvedQuotes.reduce((acc, q) => {
    return acc + (q.lineItems?.reduce((s, item) => s + item.amount * (item.quantity || 1), 0) || 0);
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
          <Input
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="text-3xl font-black tracking-[-0.03em] h-auto py-0 bg-transparent border-0 border-b border-[#F05722] focus:border-[#F05722] px-0 min-w-[260px]"
            autoFocus
          />
        ) : (
          <span
            className="flex items-center gap-3 group cursor-pointer"
            onClick={() => setIsEditingName(true)}
          >
            <h1 className="text-3xl md:text-4xl font-black tracking-[-0.03em] leading-none text-[#F0F2FA]">
              {project.name}
            </h1>
            <Pencil className="size-4 text-[#5C6080] opacity-0 group-hover:opacity-100 transition-opacity" />
          </span>
        )
      }
      description={`Recorded on ${new Date(project.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`}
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
          <div className="flex items-center gap-1.5 text-sm text-[#9498B8]">
            <User className="size-4 text-[#5C6080]" />
            <span>{project.supervisorId}</span>
          </div>
        )}
        <div className="flex items-center gap-1.5 text-sm text-[#9498B8]">
          <Calendar className="size-4 text-[#5C6080]" />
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
            (project.status as string) === "COMPLETED"
              ? "green"
              : (project.status as string) === "EXECUTION"
                ? "blue"
                : "zinc"
          }
        />
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          {
            label: "Progress",
            icon: Activity,
            value: <>{progressPercent}%</>,
            extra: (
              <div className="mt-2 h-1 bg-[#2A2D3E] overflow-hidden">
                <div
                  className="h-full bg-[#F05722] transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            ),
          },
          {
            label: "Project Value",
            icon: Package,
            value: <>₹{totalVendorCost.toLocaleString()}</>,
          },
          {
            label: "Profit",
            icon: DollarSign,
            value: (
              <span className={totalProfit >= 0 ? "text-[#4ADE80]" : "text-[#F87171]"}>
                ₹{totalProfit.toLocaleString()}
              </span>
            ),
          },
          { label: "Days Active", icon: Clock, value: <>{daySequence}</> },
        ].map((stat) => (
          <Section key={stat.label}>
            <SectionContent className="p-4">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] flex items-center gap-1.5 mb-2">
                <stat.icon className="size-3.5" /> {stat.label}
              </p>
              <p className="text-2xl font-black tracking-[-0.02em] text-[#F0F2FA]">{stat.value}</p>
              {stat.extra}
            </SectionContent>
          </Section>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tasks — left 2/3 */}
        <div className="lg:col-span-2 space-y-4">
          <Section>
            <SectionHeader
              icon={<Activity className="size-4" />}
              title="Project Tasks"
              actions={
                <Button size="icon-sm" onClick={() => setTaskDialogOpen(true)}>
                  <Plus className="size-4" />
                </Button>
              }
            />
            {tasks.length === 0 ? (
              <SectionContent className="py-16 text-center">
                <p className="text-sm font-bold text-[#5C6080]">No tasks added yet</p>
                <p className="text-xs text-[#5C6080] mt-1">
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
              </SectionContent>
            ) : (
              <div className="divide-y divide-[#2A2D3E]">
                {tasks.map((task) => (
                  <div key={task.id}>
                    {/* Task header */}
                    <div className="flex items-center justify-between px-6 py-4 bg-[#1A1D2B] border-b border-[#2A2D3E]">
                      <div>
                        <p className="text-sm font-black tracking-[-0.01em] text-[#F0F2FA]">
                          {task.title}
                        </p>
                        <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-0.5">
                          Due{" "}
                          {new Date(task.dueDate).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                          {task.documents &&
                            task.documents.length > 0 &&
                            ` · ${task.documents.length} files`}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="icon-sm"
                        onClick={() => setActiveTaskDoc(task)}
                      >
                        <FileText className="size-4" />
                      </Button>
                    </div>
                    {/* Subtasks */}
                    <ul className="divide-y divide-[#2A2D3E]">
                      {task.subtasks?.map((sub) => (
                        <li
                          key={sub.id}
                          className="flex items-center justify-between px-6 py-3 hover:bg-[#212436]/40 transition-colors"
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
                                "w-5 h-5 border-2 flex items-center justify-center transition-all shrink-0",
                                sub.status === "done"
                                  ? "bg-[#4ADE80] border-[#4ADE80] text-black"
                                  : "border-[#2A2D3E] hover:border-[#F05722]"
                              )}
                            >
                              {sub.status === "done" && <CheckCircle className="size-3.5" />}
                            </button>
                            <span
                              className={cn(
                                "text-sm font-medium",
                                sub.status === "done"
                                  ? "line-through text-[#5C6080]"
                                  : "text-[#F0F2FA]"
                              )}
                            >
                              {sub.title}
                            </span>
                          </div>
                          <ChevronRight className="size-4 text-[#2A2D3E]" />
                        </li>
                      ))}
                      <li className="px-6 py-3">
                        <button className="text-xs font-bold text-[#5C6080] flex items-center gap-1.5 hover:text-[#F05722] transition-colors uppercase tracking-[0.1em]">
                          <Plus className="size-3.5" /> Add subtask
                        </button>
                      </li>
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </Section>
        </div>

        {/* Sidebar — right 1/3 */}
        <div className="space-y-6">
          {/* Payments */}
          <Section>
            <SectionHeader
              icon={<DollarSign className="size-4" />}
              title="Payments"
              description="Payment history"
            />
            <SectionContent className="p-0">
              {payments.length === 0 ? (
                <p className="text-xs text-[#5C6080] text-center py-8">No payments recorded</p>
              ) : (
                <div className="divide-y divide-[#2A2D3E]">
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      className="px-6 py-3 flex items-center justify-between hover:bg-[#212436]/40 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 bg-[#172E22] border border-[#2A2D3E] flex items-center justify-center shrink-0">
                          <ShieldCheck className="size-3.5 text-[#4ADE80]" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-[#F0F2FA]">{p.milestone}</p>
                          <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#5C6080]">
                            ₹{p.amount?.toLocaleString()} · {p.status}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="size-4 text-[#2A2D3E]" />
                    </div>
                  ))}
                </div>
              )}
            </SectionContent>
          </Section>

          {/* Quotations */}
          <Section>
            <SectionHeader
              icon={<FileText className="size-4" />}
              title="Quotations"
              description={`${quotations.length} version${quotations.length !== 1 ? "s" : ""}`}
            />
            <SectionContent className="p-0">
              {quotations.length === 0 ? (
                <p className="text-xs text-[#5C6080] text-center py-8">No quotations yet</p>
              ) : (
                <div className="divide-y divide-[#2A2D3E]">
                  {quotations.map((q) => (
                    <div
                      key={q.id}
                      className="px-6 py-3 flex items-center justify-between group hover:bg-[#212436]/40 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <Package className="w-4 h-4 text-[#5C6080]" />
                        <div>
                          <p className="text-sm font-bold text-[#F0F2FA]">v{q.version}.0</p>
                          <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#5C6080]">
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
            </SectionContent>
          </Section>

          {/* Expenses */}
          <Section>
            <SectionHeader
              icon={<CreditCard className="size-4" />}
              title="Expenses"
              description="Linked transactions"
              actions={
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-[#5C6080]"
                  onClick={() => router.push(`/finance?projectId=${project.id}`)}
                >
                  View All
                </Button>
              }
            />
            <SectionContent className="p-0">
              {transactions.length === 0 ? (
                <p className="text-xs text-[#5C6080] text-center py-8">No linked transactions</p>
              ) : (
                <div className="divide-y divide-[#2A2D3E]">
                  {transactions.slice(0, 5).map((tx) => (
                    <div
                      key={tx.id}
                      className="px-6 py-3 flex items-center justify-between hover:bg-[#212436]/40 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#F0F2FA]">{tx.subCategory}</p>
                        <p className="text-[9px] font-bold uppercase tracking-[0.1em] text-[#5C6080]">
                          {tx.category} ·{" "}
                          {new Date(tx.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "text-sm font-black",
                          tx.type === "income" ? "text-[#4ADE80]" : "text-[#F0F2FA]"
                        )}
                      >
                        {tx.type === "income" ? "+" : "−"}₹{tx.amount?.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </SectionContent>
          </Section>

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
