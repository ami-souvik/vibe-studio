"use client";

import { useState } from "react";
import {
  Button,
  Card,
  EmptyState,
  Input,
  MobileCard,
  PageHeader,
  ResponsiveView,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@polaris-frame/ui";
import { Project } from "@/types";
import { Search, Trash, Layout, Eye, UserPlus, Ghost, Plus, FolderOpen } from "lucide-react";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { DeleteProjectDialog } from "@/components/projects/delete-project-dialog";
import { useRouter } from "next/navigation";

interface ProjectsClientProps {
  initialProjects: Project[];
}

export function ProjectsClient({ initialProjects }: ProjectsClientProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [search, setSearch] = useState("");
  const router = useRouter();

  const handleEdit = (project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedProject(project);
    setIsDialogOpen(true);
  };

  const handleDeleteClick = (project: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    setProjectToDelete(project);
    setIsDeleteDialogOpen(true);
  };

  const onDeleteSuccess = (id: string) => setProjects(projects.filter((p) => p.id !== id));

  const filteredProjects = projects.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.id?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <PageHeader
        title={
          <span className="inline-flex items-center gap-2">
            <FolderOpen size={18} />
            Projects
          </span>
        }
      />
      {/* ── Filter bar ── */}
      <div className="mb-5 flex flex-wrap items-center gap-2.5">
        <div className="min-w-[200px] flex-1 sm:max-w-xs">
          <Input
            placeholder="Search by project name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      {filteredProjects.length === 0 ? (
        <EmptyState
          icon={<Ghost className="h-6 w-6" />}
          title="No projects yet"
          description="Get started by creating your first entry."
          action={
            <Button variant="primary" onClick={() => setIsDialogOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              New projects
            </Button>
          }
        />
      ) : (
        <ResponsiveView
          desktop={
            <Card padded={false} className="overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Project Name</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Supervisor</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="pr-5 text-right">Actions</TableHead>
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
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-black/8 bg-[#f7f7f7]">
                            <Layout className="h-4 w-4 text-[#616161]" />
                          </div>
                          <div>
                            <div className="font-semibold text-[#101010] transition-colors hover:text-[#005bd3]">
                              {project.name}
                            </div>
                            <div className="mt-0.5 font-mono text-xs text-[#8a8a8a]">
                              {project.id?.slice(0, 12).toUpperCase()}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge
                          label={project.status?.replace("_", " ")}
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
                          <div className="flex h-6 w-6 items-center justify-center rounded-full border border-black/8 bg-[#f2f2f2] text-xs font-semibold uppercase text-[#616161]">
                            {project.supervisorId?.slice(0, 1) || "?"}
                          </div>
                          <span className="text-[13px] text-[#616161]">
                            {project.supervisorId || "—"}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-[13px] text-[#616161]">
                        {new Date(project.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "2-digit",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            variant="secondary"
                            size="sm"
                            aria-label={`View ${project.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              router.push(`/projects/${project.id}`);
                            }}
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            aria-label={`Assign ${project.name}`}
                            onClick={(e) => handleEdit(project, e)}
                          >
                            <UserPlus className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            variant="danger-soft"
                            size="sm"
                            aria-label={`Delete ${project.name}`}
                            onClick={(e) => handleDeleteClick(project, e)}
                          >
                            <Trash className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          }
          mobile={filteredProjects.map((project) => (
            <MobileCard
              key={project.id}
              title={project.name}
              subtitle={project.id?.slice(0, 8).toUpperCase()}
              headerIcon={<Layout className="h-5 w-5 text-[#616161]" />}
              status={
                <StatusBadge
                  label={project.status?.replace("_", " ")}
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
                { label: "Supervisor", value: project.supervisorId || "—" },
                { label: "Started", value: new Date(project.createdAt).toLocaleDateString() },
              ]}
              actions={
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => router.push(`/projects/${project.id}`)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </Button>
                  <Button variant="secondary" size="sm" onClick={(e) => handleEdit(project, e)}>
                    <UserPlus className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="danger-soft"
                    size="sm"
                    onClick={(e) => handleDeleteClick(project, e)}
                  >
                    <Trash className="h-3.5 w-3.5" />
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
    </>
  );
}
