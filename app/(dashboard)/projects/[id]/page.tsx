"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Project, Task, TaskStatus, DocumentItem, Quotation, Payment, Transaction } from "@/types";
import {
  Button,
  DetailPageSkeleton,
  EmptyState,
  Input,
  KpiCard,
  KpiGrid,
  PageLayout,
  Section,
  SectionContent,
  SectionHeader,
  StatusBadge,
} from "@polaris-frame/ui";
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

  const handleClone = (original: Quotation, e: React.MouseEvent) => {
    e.stopPropagation();
    router.push(`/quotation/new?cloneId=${original.id}`);
  };

  if (loading) return <DetailPageSkeleton />;

  if (!project)
    return (
      <PageLayout
        title="Project Not Found"
        actions={
          <Button variant="secondary" size="sm" onClick={() => router.push("/projects")}>
            <ArrowLeft className="h-4 w-4" /> Back
          </Button>
        }
      >
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="Project not found"
          description="This project record may have been deleted."
        />
      </PageLayout>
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
            className="min-w-[260px] text-xl font-semibold"
            autoFocus
          />
        ) : (
          <span
            className="group inline-flex cursor-pointer items-center gap-2.5"
            onClick={() => setIsEditingName(true)}
          >
            <span>{project.name}</span>
            <Pencil className="h-4 w-4 text-[#616161] opacity-0 transition-opacity group-hover:opacity-100" />
          </span>
        )
      }
      description={`Recorded on ${new Date(project.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`}
      actions={
        <div className="flex flex-wrap gap-2">
          {isEditingName ? (
            <>
              <Button
                variant="secondary"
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
              <Button variant="secondary" size="sm" onClick={() => router.push("/projects")}>
                <ArrowLeft className="size-4" /> Back
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => router.push(`/payments/new?projectId=${project.id}`)}
              >
                <CreditCard className="size-4" /> Payment
              </Button>
              <Button
                size="sm"
                onClick={() => router.push(`/quotation/new?projectId=${project.id}`)}
              >
                <Plus className="size-4" /> Quotation
              </Button>
            </>
          )}
        </div>
      }
    >
      {/* Meta row */}
      <div className="flex flex-wrap items-center gap-3 pb-6">
        {project.supervisorId && (
          <div className="flex items-center gap-1.5 text-sm text-[#616161]">
            <User className="h-4 w-4 text-[#616161]" />
            <span>{project.supervisorId}</span>
          </div>
        )}
        <div className="flex items-center gap-1.5 text-sm text-[#616161]">
          <Calendar className="h-4 w-4 text-[#616161]" />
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
      <KpiGrid columns={4} className="mb-6">
        <KpiCard
          label="Progress"
          icon={<Activity className="h-4 w-4" />}
          value={`${progressPercent}%`}
          delta={
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#e5e5e5]">
              <div
                className="h-full rounded-full bg-[#101010] transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          }
        />
        <KpiCard
          label="Project Value"
          icon={<Package className="h-4 w-4" />}
          value={`₹${totalVendorCost.toLocaleString()}`}
        />
        <KpiCard
          label="Profit"
          icon={<DollarSign className="h-4 w-4" />}
          value={
            <span className={totalProfit >= 0 ? "text-[#136835]" : "text-[#b91c1c]"}>
              ₹{totalProfit.toLocaleString()}
            </span>
          }
        />
        <KpiCard label="Days Active" icon={<Clock className="h-4 w-4" />} value={daySequence} />
      </KpiGrid>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Tasks — left 2/3 */}
        <div className="space-y-4 lg:col-span-2">
          <Section>
            <SectionHeader
              icon={<Activity className="h-4 w-4" />}
              title="Project Tasks"
              actions={
                <Button variant="primary" size="sm" onClick={() => setTaskDialogOpen(true)}>
                  <Plus className="h-4 w-4" />
                </Button>
              }
            />
            {tasks.length === 0 ? (
              <SectionContent className="py-16 text-center">
                <p className="text-sm font-semibold text-[#101010]">No tasks added yet</p>
                <p className="mt-1 text-xs text-[#616161]">
                  Break down your project into stages and action items.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-4"
                  onClick={() => setTaskDialogOpen(true)}
                >
                  Add Task
                </Button>
              </SectionContent>
            ) : (
              <div className="divide-y divide-black/8">
                {tasks.map((task) => (
                  <div key={task.id}>
                    {/* Task header */}
                    <div className="flex items-center justify-between border-b border-black/8 bg-[#fafafa] px-5 py-3.5">
                      <div>
                        <p className="text-sm font-semibold tracking-tight text-[#101010]">
                          {task.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[#616161]">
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
                        variant="secondary"
                        size="sm"
                        aria-label="Task documents"
                        onClick={() => setActiveTaskDoc(task)}
                      >
                        <FileText className="h-4 w-4" />
                      </Button>
                    </div>
                    {/* Subtasks */}
                    <ul className="divide-y divide-black/8">
                      {task.subtasks?.map((sub) => (
                        <li
                          key={sub.id}
                          className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-[#fafafa]"
                        >
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                updateSubtaskStatus(
                                  task.id,
                                  sub.id,
                                  sub.status === "done" ? "open" : "done"
                                )
                              }
                              className={cn(
                                "flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-md border-2 transition-all",
                                sub.status === "done"
                                  ? "border-[#136835] bg-[#136835] text-white"
                                  : "border-black/20 hover:border-[#101010]"
                              )}
                            >
                              {sub.status === "done" && <CheckCircle className="h-3.5 w-3.5" />}
                            </button>
                            <span
                              className={cn(
                                "text-sm font-medium",
                                sub.status === "done"
                                  ? "text-[#8a8a8a] line-through"
                                  : "text-[#101010]"
                              )}
                            >
                              {sub.title}
                            </span>
                          </div>
                          <ChevronRight className="h-4 w-4 text-[#8a8a8a]" />
                        </li>
                      ))}
                      <li className="px-5 py-2.5">
                        <button
                          type="button"
                          onClick={() => setTaskDialogOpen(true)}
                          className="flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#616161] transition-colors hover:text-[#101010]"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add subtask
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
              icon={<DollarSign className="h-4 w-4" />}
              title="Payments"
              description="Payment history"
            />
            <SectionContent className="!p-0">
              {payments.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#616161]">No payments recorded</p>
              ) : (
                <div className="divide-y divide-black/8">
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-[#fafafa]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/8 bg-emerald-50">
                          <ShieldCheck className="h-3.5 w-3.5 text-[#136835]" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-[#101010]">{p.milestone}</p>
                          <p className="text-xs text-[#616161]">
                            ₹{p.amount?.toLocaleString()} · {p.status}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#8a8a8a]" />
                    </div>
                  ))}
                </div>
              )}
            </SectionContent>
          </Section>

          {/* Quotations */}
          <Section>
            <SectionHeader
              icon={<FileText className="h-4 w-4" />}
              title="Quotations"
              description={`${quotations.length} version${quotations.length !== 1 ? "s" : ""}`}
            />
            <SectionContent className="!p-0">
              {quotations.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#616161]">No quotations yet</p>
              ) : (
                <div className="divide-y divide-black/8">
                  {quotations.map((q) => (
                    <div
                      key={q.id}
                      className="group flex items-center justify-between px-5 py-3 transition-colors hover:bg-[#fafafa]"
                    >
                      <div className="flex items-center gap-3">
                        <Package className="h-4 w-4 text-[#616161]" />
                        <div>
                          <p className="text-sm font-semibold text-[#101010]">v{q.version}.0</p>
                          <p className="text-xs text-[#616161] tabular-nums">
                            ₹{q.finalPrice?.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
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
                        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                          <Button
                            variant="subtle"
                            size="sm"
                            aria-label="Clone quotation"
                            onClick={(e) => handleClone(q, e)}
                          >
                            <Copy className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="subtle"
                            size="sm"
                            aria-label="Edit quotation"
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              router.push(`/quotation/new?id=${q.id}`);
                            }}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="subtle"
                            size="sm"
                            aria-label="View quotation"
                            onClick={() => router.push(`/quotation/${q.id}`)}
                          >
                            <Eye className="h-3.5 w-3.5" />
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
              icon={<CreditCard className="h-4 w-4" />}
              title="Expenses"
              description="Linked transactions"
              actions={
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={() => router.push(`/finance?projectId=${project.id}`)}
                >
                  View All
                </Button>
              }
            />
            <SectionContent className="!p-0">
              {transactions.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#616161]">No linked transactions</p>
              ) : (
                <div className="divide-y divide-black/8">
                  {transactions.slice(0, 5).map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between px-5 py-3 transition-colors hover:bg-[#fafafa]"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#101010]">{tx.subCategory}</p>
                        <p className="text-xs text-[#616161]">
                          {tx.category} ·{" "}
                          {new Date(tx.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "text-sm font-semibold tabular-nums",
                          tx.type === "income" ? "text-[#136835]" : "text-[#101010]"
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
