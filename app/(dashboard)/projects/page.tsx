"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Project } from "@/types";
import { Search, Plus, Trash, Layout } from "lucide-react";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/core";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { ResponsiveView } from "@/components/dashboard/responsive-view";
import { EmptyTable } from "@/components/layout/empty-table";

export default function ProjectsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const router = useRouter();

  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.json())
      .then((data) => {
        setProjects(data);
        setLoading(false);
      });
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (
      !confirm(
        "Are you sure you want to permanently delete this project? This will NOT delete associated site visits or quotations."
      )
    )
      return;
    try {
      const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProjects(projects.filter((p) => p.id !== id));
        toast.success("Project record archived");
      } else {
        toast.error("Failed to delete project");
      }
    } catch (e) {
      console.error(e);
      toast.error("Internal delete error");
    }
  };

  const filteredProjects = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageContainer>
      <PageHeader
        title="Project Master"
        description="Active atelier operations and client deliverable tracking."
        actions={
          <Button onClick={() => setIsDialogOpen(true)} className="rounded-full">
            <Plus className="w-4 h-4 mr-2" />
            Initialize Project
          </Button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="relative col-span-1 md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by project name..."
            className="pl-10 h-10 rounded-xl"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center animate-pulse text-slate-400 font-medium tracking-widest uppercase text-xs">
          Compiling master list...
        </div>
      ) : filteredProjects.length === 0 ? (
        <EmptyTable label="Projects" onAction={() => setIsDialogOpen(true)} />
      ) : (
        <ResponsiveView
          desktop={
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-sm">
              <Table>
                <TableHeader className="bg-slate-50/50 border-b border-slate-100">
                  <TableRow>
                    <TableHead className="font-bold py-4 px-6 text-zinc-900">
                      Project Name
                    </TableHead>
                    <TableHead className="font-bold text-center text-zinc-900">Status</TableHead>
                    <TableHead className="font-bold px-6 text-zinc-900">Supervisor</TableHead>
                    <TableHead className="font-bold px-6 text-zinc-900">Created</TableHead>
                    <TableHead className="text-right pr-6 font-bold text-zinc-900">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProjects.map((project) => (
                    <TableRow
                      key={project.id}
                      className="group hover:bg-slate-50/50 transition-colors cursor-pointer"
                      onClick={() => router.push(`/projects/${project.id}`)}
                    >
                      <TableCell className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100 text-slate-400">
                            <Layout className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold text-zinc-900 leading-tight">
                              {project.name}
                            </div>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                              {project.id.slice(0, 12).toUpperCase()}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <StatusBadge
                          label={project.status.replace("_", " ")}
                          variant={project.status === "completed" ? "green" : "blue"}
                        />
                      </TableCell>
                      <TableCell className="px-6">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-slate-50 flex items-center justify-center text-[10px] font-bold text-slate-400 border border-slate-100 uppercase">
                            {project.supervisorId?.slice(0, 1)}
                          </div>
                          <span className="text-sm font-medium text-zinc-600">
                            {project.supervisorId}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                        {new Date(project.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "2-digit",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-slate-300 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all rounded-full"
                          onClick={(e) => handleDelete(project.id, e)}
                        >
                          <Trash className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          }
          mobile={filteredProjects.map((project) => (
            <MobileCard
              key={project.id}
              title={project.name}
              subtitle={project.id.slice(0, 8).toUpperCase()}
              headerIcon={<Layout className="h-5 w-5 text-slate-400" />}
              status={
                <StatusBadge
                  label={project.status.replace("_", " ")}
                  variant={project.status === "completed" ? "green" : "blue"}
                />
              }
              details={[
                { label: "Supervisor", value: project.supervisorId },
                {
                  label: "Started",
                  value: new Date(project.createdAt).toLocaleDateString(),
                },
              ]}
              actions={
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-slate-300 rounded-full"
                    onClick={(e) => handleDelete(project.id, e)}
                  >
                    <Trash className="w-4 h-4" />
                  </Button>
                </div>
              }
              onClick={() => router.push(`/projects/${project.id}`)}
            />
          ))}
        />
      )}
      <ProjectDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
    </PageContainer>
  );
}
