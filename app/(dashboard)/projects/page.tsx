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
import { Search, Trash, Layout, Eye, UserPlus } from "lucide-react";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/core";

import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { MobileCard } from "@/components/dashboard/mobile-card";
import { ResponsiveView } from "@/components/dashboard/responsive-view";
import { EmptyTable } from "@/components/layout/empty-table";

export default function ProjectsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const router = useRouter();

  const handleEdit = (project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedProject(project);
    setIsDialogOpen(true);
  };

  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.json())
      .then((data) => {
        setProjects(data);
        setLoading(false);
      });
  }, []);

  const handleDeleteClick = (project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    setProjectToDelete(project);
    setIsDeleteDialogOpen(true);
  };

  const onDeleteSuccess = (id: string) => {
    setProjects(projects.filter((p) => p.id !== id));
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
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="relative col-span-1 md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by project name..."
            className="pl-10 h-10"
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project Name</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Supervisor</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right pr-6">Actions</TableHead>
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
                          <div className="font-bold text-zinc-900 leading-tight underline hover:text-zinc-600 transition-colors">
                            {project.name}
                          </div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            {project.id.slice(0, 12).toUpperCase()}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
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
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-blue-600 bg-blue-50 transition-all rounded-full"
                          onClick={() => router.push(`/projects/${project.id}`)}
                          title="View Project"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-purple-600 bg-purple-50 transition-all rounded-full"
                          onClick={(e) => handleEdit(project, e)}
                          title="Assign Supervisor"
                        >
                          <UserPlus className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-red-600 bg-red-50 transition-all rounded-full"
                          onClick={(e) => handleDeleteClick(project, e)}
                          title="Archive Project"
                        >
                          <Trash className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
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
                    className="h-8 w-8 text-blue-600 bg-blue-50 rounded-full"
                    onClick={() => router.push(`/projects/${project.id}`)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-purple-600 bg-purple-50 rounded-full"
                    onClick={(e) => handleEdit(project, e)}
                  >
                    <UserPlus className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="h-8 w-8 text-red-600 bg-red-50 rounded-full"
                    onClick={(e) => handleDeleteClick(project, e)}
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
      <ProjectDialog
        open={isDialogOpen}
        onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) setSelectedProject(null);
        }}
        project={selectedProject}
      />
      {projectToDelete && (
        <DeleteProjectDialog
          open={isDeleteDialogOpen}
          onOpenChange={setIsDeleteDialogOpen}
          project={projectToDelete}
          onSuccess={onDeleteSuccess}
        />
      )}
    </PageContainer>
  );
}
