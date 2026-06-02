"use client";

import { useEffect, useState } from "react";
import { Button, PageLayout } from "shared";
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
    <PageLayout
      title="Project Master"
      description="Active atelier operations and client deliverable tracking."
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5">
        <div className="relative col-span-1 md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#5C6080]" />
          <Input
            placeholder="Search by project name..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center animate-pulse text-[#5C6080]">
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
                  <TableHead className="text-right pr-5">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProjects.map((project) => (
                  <TableRow
                    key={project.id}
                    className="cursor-pointer"
                    onClick={() => router.push(`/projects/${project.id}`)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-[#212436] flex items-center justify-center shrink-0 border border-[#2A2D3E]">
                          <Layout className="w-4 h-4 text-[#5C6080]" />
                        </div>
                        <div>
                          <div className="font-semibold text-[#F0F2FA] hover:text-[#7FA3FF] transition-colors">
                            {project.name}
                          </div>
                          <div className="text-xs text-[#5C6080] font-mono mt-0.5">
                            {project.id.slice(0, 12).toUpperCase()}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        label={project.status.replace("_", " ")}
                        variant={
                          ["COMPLETED", "CONFIRMED", "completed"].includes(project.status)
                            ? "green"
                            : ["DROPPED", "dropped"].includes(project.status)
                              ? "red"
                              : "blue"
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#212436] flex items-center justify-center text-xs font-semibold text-[#9498B8] border border-[#2A2D3E] uppercase">
                          {project.supervisorId?.slice(0, 1) || "?"}
                        </div>
                        <span className="text-sm text-[#9498B8]">
                          {project.supervisorId || "—"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-[#9498B8]">
                      {new Date(project.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "2-digit",
                        year: "numeric",
                      })}
                    </TableCell>
                    <TableCell className="text-right pr-5">
                      <div className="flex justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-[#5CA8FF] bg-[#1B2F52] hover:bg-[#1B2F52]/80"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/projects/${project.id}`);
                          }}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-[#A78BFA] bg-[#2A1E52] hover:bg-[#2A1E52]/80"
                          onClick={(e) => handleEdit(project, e)}
                        >
                          <UserPlus className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-[#F87171] bg-[#2E1A1A] hover:bg-[#2E1A1A]/80"
                          onClick={(e) => handleDeleteClick(project, e)}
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
              headerIcon={<Layout className="h-5 w-5 text-[#5C6080]" />}
              status={
                <StatusBadge
                  label={project.status.replace("_", " ")}
                  variant={
                    ["COMPLETED", "CONFIRMED", "completed"].includes(project.status)
                      ? "green"
                      : ["DROPPED", "dropped"].includes(project.status)
                        ? "red"
                        : "blue"
                  }
                />
              }
              details={[
                { label: "Supervisor", value: project.supervisorId },
                { label: "Started", value: new Date(project.createdAt).toLocaleDateString() },
              ]}
              actions={
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-[#5CA8FF] bg-[#1B2F52]"
                    onClick={() => router.push(`/projects/${project.id}`)}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-[#A78BFA] bg-[#2A1E52]"
                    onClick={(e) => handleEdit(project, e)}
                  >
                    <UserPlus className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-[#F87171] bg-[#2E1A1A]"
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
    </PageLayout>
  );
}
