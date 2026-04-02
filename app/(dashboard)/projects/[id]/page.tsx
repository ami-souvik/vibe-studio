"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Project, Task, TaskStatus } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  Input,
  Select,
} from "@/components/ui/core";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Calendar,
  CheckCircle,
  Clock,
  Plus,
  LayoutList,
  ChevronDown,
  ChevronRight,
  CheckSquare,
  Square,
  MoreVertical,
  MessageSquare,
  DollarSign,
  FileText,
  CreditCard,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/dashboard/page-header";
import { TaskDialog } from "@/components/tasks/task-dialog";
import { DocumentSection } from "@/components/documents/document-section";
import { TaskDocumentsDialog } from "@/components/tasks/task-documents-dialog";
import { toast } from "sonner";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [quotations, setQuotations] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [taskDialogOpen, setTaskDialogOpen] = useState(false);
  const [activeTaskDoc, setActiveTaskDoc] = useState<Task | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchTasks = async () => {
    const res = await fetch(`/api/tasks?entityId=${id}&entityType=project`);
    const data = await res.json();
    setTasks(Array.isArray(data) ? data : []);
  };

  useEffect(() => {
    const fetchProjectData = async () => {
      try {
        const [projRes, tasksRes, quoteRes, payRes] = await Promise.all([
          fetch(`/api/projects/${id}`),
          fetch(`/api/tasks?entityId=${id}&entityType=project`),
          fetch(`/api/quotation?projectId=${id}`),
          fetch(`/api/payments?projectId=${id}`),
        ]);
        const projectData = await projRes.json();
        const tasksData = await tasksRes.json();
        const quoteData = await quoteRes.json();
        const payData = await payRes.json();
        setProject(projectData);
        setTasks(Array.isArray(tasksData) ? tasksData : []);
        setQuotations(quoteData);
        setPayments(payData);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProjectData();
  }, [id]);

  const updateSubtaskStatus = async (taskId: string, subtaskId: string, status: TaskStatus) => {
    const tObj = tasks.find((t) => t.id === taskId);
    if (!tObj) return;

    const newSubtasks = tObj.subtasks?.map((s) => (s.id === subtaskId ? { ...s, status } : s));

    // Optimistic UI update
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

  const updateProjectDocs = async (documents: any[]) => {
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

  const updateTaskDocs = async (taskId: string, documents: any[]) => {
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

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin h-8 w-8 border-b-2 border-primary rounded-full"></div>
      </div>
    );

  if (!project) return <div>Project not found.</div>;

  const totalSubtasks = tasks.reduce((acc, t) => acc + (t.subtasks?.length || 0), 0);
  const completedSubtasks = tasks.reduce(
    (acc, t) => acc + (t.subtasks?.filter((s) => s.status === "done").length || 0),
    0
  );
  const progressPercent =
    totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  const headerActions = (
    <div className="flex gap-3">
      <Button
        variant="outline"
        className="rounded-none border-2 border-slate-900 font-bold uppercase px-6"
        asChild
      >
        <Link href={`/payments/new?projectId=${project.id}`}>
          <CreditCard className="w-4 h-4 mr-2" /> Record Payment
        </Link>
      </Button>
      <Button
        className="rounded-none bg-slate-900 text-white font-bold uppercase px-8 hover:bg-slate-800"
        asChild
      >
        <Link href={`/quotation/new?projectId=${project.id}`}>
          <Plus className="w-4 h-4 mr-2" /> New Quotation
        </Link>
      </Button>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-20">
      <PageHeader
        title={project.name}
        description="Execution oversight, milestone tracking, and task management."
        actions={headerActions}
      >
        <div className="flex items-center gap-6 text-sm text-slate-500 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4" />
            <span className="font-medium">Hitesh Gupta (Supervisor)</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span className="font-medium">
              Started {new Date(project.createdAt).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="rounded-none border-slate-900 bg-white text-[10px] font-black uppercase tracking-widest"
            >
              {project.status}
            </Badge>
          </div>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard
          label="Progress"
          value={`${progressPercent}%`}
          icon={<LayoutList className="w-4 h-4" />}
          color="text-primary"
        />
        <MetricCard
          label="Project Value"
          value={`Rs. ${quotations[0]?.finalPrice?.toLocaleString() || "0"}`}
          icon={<DollarSign className="w-4 h-4" />}
          color="text-slate-900"
        />
        <MetricCard
          label="Open Tasks"
          value={tasks.length.toString()}
          icon={<CheckSquare className="w-4 h-4" />}
        />
        <MetricCard label="Days Running" value="45" icon={<Clock className="w-4 h-4" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-2 mt-12">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold uppercase tracking-tighter">Execution Board</h2>
            <Button
              size="sm"
              onClick={() => setTaskDialogOpen(true)}
              className="rounded-none bg-slate-900"
            >
              <Plus className="w-4 h-4 mr-2" /> New Task
            </Button>
          </div>

          <div className="space-y-4">
            {tasks.length === 0 && (
              <Card className="p-12 border-dashed flex flex-col items-center gap-4 bg-slate-50/50">
                <LayoutList className="w-12 h-12 text-slate-300" />
                <p className="text-slate-500 font-medium">
                  Break down your project into rooms and execution tasks.
                </p>
                <Button variant="outline">Get Started with Task Templates</Button>
              </Card>
            )}
            {tasks.map((task, i) => (
              <Card key={task.id} className="overflow-hidden">
                <CardHeader className="bg-slate-50/50 py-3 px-5 flex flex-row items-center justify-between border-b">
                  <div className="flex flex-col">
                    <CardTitle className="text-sm font-bold uppercase tracking-tight text-slate-700">
                      {task.title}
                    </CardTitle>
                    <CardDescription className="text-xs">
                      Due {new Date(task.dueDate).toLocaleDateString()}
                      {task.documents && task.documents.length > 0 && (
                        <span className="ml-2 inline-flex items-center text-slate-400">
                          &bull; <FileText className="w-3 h-3 ml-1 mr-0.5" />{" "}
                          {task.documents.length}
                        </span>
                      )}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={task.status === "done" ? "default" : "secondary"}>
                      {task.status}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:text-slate-900 transition-colors"
                      onClick={() => setActiveTaskDoc(task)}
                    >
                      <FileText className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <ul className="divide-y">
                    {task.subtasks?.map((sub, j) => (
                      <li
                        key={sub.id}
                        className="group flex items-center justify-between px-6 py-4 hover:bg-slate-50/80 transition-all"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            onClick={() =>
                              updateSubtaskStatus(
                                task.id,
                                sub.id,
                                sub.status === "done" ? "open" : "done"
                              )
                            }
                            className="cursor-pointer transition-transform active:scale-95"
                          >
                            {sub.status === "done" ? (
                              <CheckCircle className="w-5 h-5 text-green-500 drop-shadow-sm" />
                            ) : (
                              <Square className="w-5 h-5 text-slate-300 hover:text-primary transition-colors" />
                            )}
                          </div>
                          <span
                            className={`text-sm font-medium ${sub.status === "done" ? "text-slate-400 line-through" : "text-slate-700"}`}
                          >
                            {sub.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2"
                          >
                            Log Note
                          </Button>
                          <Button variant="ghost" size="sm" className="h-8 text-slate-400">
                            <Plus className="w-3 h-3" />
                          </Button>
                        </div>
                      </li>
                    ))}
                    <li className="px-6 py-3 bg-slate-50/30">
                      <button className="text-xs font-bold text-primary flex items-center gap-1 hover:underline">
                        <Plus className="w-3 h-3" /> Add Step
                      </button>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <Card className="border-primary/10 bg-gradient-to-br from-primary/5 to-white">
            <CardHeader>
              <CardTitle className="text-lg">Project Health</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-bold uppercase tracking-tight text-slate-400">
                  <span>Total Completion</span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-100 shadow-inner">
                  <div
                    className="h-full bg-primary transition-all duration-700 ease-out shadow-lg"
                    style={{ width: `${progressPercent}%` }}
                  ></div>
                </div>
              </div>

              <div className="pt-4 border-t space-y-4">
                <ProjectUpdateItem
                  title="Living Room Cutting Completed"
                  user="Ravi S."
                  time="2h ago"
                />
                <ProjectUpdateItem
                  title="Kitchen Material Delivered"
                  user="Priya D."
                  time="5h ago"
                />
                <ProjectUpdateItem
                  title="Installation for Master Bed started"
                  user="Hitesh G."
                  time="Yesterday"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border-slate-200">
            <CardHeader className="bg-slate-50 border-b">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <CreditCard className="w-4 h-4" /> Recent Payments
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100">
                {payments.length === 0 && (
                  <div className="p-8 text-center text-slate-400 italic text-xs">
                    No payments recorded.
                  </div>
                )}
                {payments.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 flex justify-between items-center bg-white group hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-none bg-green-50 border border-green-200 flex items-center justify-center text-green-600">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold">{p.milestone} Milestone</p>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">
                          Amt: Rs. {p.amount?.toLocaleString()} • {p.status}
                        </p>
                      </div>
                    </div>
                    <Badge className="bg-slate-100 text-slate-400 text-[8px] border-none">
                      REF-{p.id.slice(-4).toUpperCase()}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-none border-slate-200">
            <CardHeader className="bg-slate-50 border-b">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <FileText className="w-4 h-4" /> Project Documents
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100">
                {quotations.length === 0 && (
                  <div className="p-8 text-center text-slate-400 italic text-xs">
                    No documents available yet.
                  </div>
                )}
                {quotations.map((q) => (
                  <div
                    key={q.id}
                    className="p-4 flex justify-between items-center group hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-none bg-white border flex items-center justify-center text-slate-400">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold">Estimation v{q.version}</p>
                        <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">
                          Value: Rs. {q.finalPrice?.toLocaleString()}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 text-[10px] uppercase font-bold tracking-widest text-slate-300 group-hover:text-primary"
                      asChild
                    >
                      <a href={`/quotation/${q.id}`}>View</a>
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <DocumentSection
            documents={project.documents || []}
            onUpdate={updateProjectDocs}
            title="Uploads & Files"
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
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: string;
  icon: any;
  color?: string;
}) {
  return (
    <Card className="py-2 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl border-r flex items-center justify-center text-slate-400 group-hover:text-primary transition-colors">
          {icon}
        </div>
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
          <p className={`text-xl font-black ${color || "text-slate-900"}`}>{value}</p>
        </div>
      </div>
    </Card>
  );
}

function ProjectUpdateItem({ title, user, time }: { title: string; user: string; time: string }) {
  return (
    <div className="flex gap-3">
      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 ring-4 ring-primary/10 shrink-0"></div>
      <div className="space-y-0.5">
        <p className="text-xs font-bold text-slate-800 leading-tight">{title}</p>
        <p className="text-[10px] text-slate-400">
          {user} • {time}
        </p>
      </div>
    </div>
  );
}
