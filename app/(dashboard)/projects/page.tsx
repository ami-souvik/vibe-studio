"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Project } from "@/types";
import { Search, Plus, Calendar, User, Trash, ChevronRight } from "lucide-react";
import { ProjectDialog } from "@/components/projects/project-dialog";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, Input } from "@/components/ui/core";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";

export default function ProjectsPage() {
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const router = useRouter();

    useEffect(() => {
        fetch("/api/projects")
            .then(res => res.json())
            .then(data => {
                setProjects(data);
                setLoading(false);
            });
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to permanently delete this project? This will NOT delete associated site visits or quotations.")) return;
        try {
            const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
            if (res.ok) {
                setProjects(projects.filter(p => p.id !== id));
                toast.success("Project record archived");
            } else {
                toast.error("Failed to delete project");
            }
        } catch (e) {
            console.error(e);
            toast.error("Internal delete error");
        }
    };

    const filteredProjects = projects.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.id.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <PageHeader
                title="Project Master"
                description="Active atelier operations and client deliverable tracking."
                actions={
                    <Button onClick={() => setIsDialogOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Initialize Project
                    </Button>
                }
            />


            {/* Filters Bar */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative col-span-1 md:col-span-2">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search by project name..."
                        className="pl-10 h-12 md:h-10"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {loading ? (
                <div className="py-20 text-center animate-pulse text-slate-400 font-serif">Compiling master list...</div>
            ) : filteredProjects.length === 0 ? (
                <div className="py-20 text-center text-slate-400 border-2 border-dashed rounded-xl">No active projects</div>
            ) : (
                <>
                    {/* PC View: Table */}
                    <div className="hidden md:block border rounded-xl bg-card/50 shadow-sm overflow-hidden">
                        <Table>
                            <TableHeader className="bg-card border-b">
                                <TableRow>
                                    <TableHead className="font-bold py-4 px-6">Project Name</TableHead>
                                    <TableHead className="font-bold text-center">Status</TableHead>
                                    <TableHead className="font-bold px-6">Supervisor</TableHead>
                                    <TableHead className="font-bold px-6">Created</TableHead>
                                    <TableHead className="text-right pr-6 font-bold">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredProjects.map(project => (
                                    <TableRow
                                        key={project.id}
                                        className="group hover:bg-slate-50 transition-colors cursor-pointer"
                                        onClick={() => router.push(`/projects/${project.id}`)}
                                    >
                                        <TableCell>
                                            <div className="font-bold text-slate-900 leading-tight">{project.name}</div>
                                            <div className="text-[10px] text-slate-300 font-mono tracking-tighter uppercase mt-0.5">{project.id.slice(0, 12)}</div>
                                        </TableCell>
                                        <TableCell className="text-center bg-slate-50/20">
                                            <Badge variant={project.status === 'completed' ? 'default' : 'secondary'} className="capitalize border-slate-900 bg-white rounded-none text-[10px] uppercase font-black tracking-widest">
                                                {project.status.replace("_", " ")}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2">
                                                <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-400 border border-slate-200 uppercase">
                                                    {project.supervisorId?.slice(0, 1)}
                                                </div>
                                                <span className="text-sm font-medium text-slate-600">{project.supervisorId}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                            {new Date(project.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                variant="ghost"
                                                size="icon-sm"
                                                className="text-slate-300 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDelete(project.id);
                                                }}
                                            >
                                                <Trash className="w-4 h-4" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Mobile View: Cards */}
                    <div className="grid grid-cols-1 gap-4 md:hidden">
                        {filteredProjects.map(project => (
                            <Card
                                key={project.id}
                                className="rounded-xl border border-slate-200 overflow-hidden cursor-pointer"
                                onClick={() => router.push(`/projects/${project.id}`)}
                            >
                                <CardContent className="p-0">
                                    <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                                        <Badge variant={project.status === 'completed' ? 'default' : 'secondary'} className="capitalize border-slate-900 bg-white rounded-none text-[9px] uppercase font-black tracking-widest">
                                            {project.status.replace("_", " ")}
                                        </Badge>
                                        <span className="text-xs text-slate-400 tabular-nums">
                                            {new Date(project.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="p-4 space-y-4">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">Internal Name</p>
                                            <h3 className="font-bold text-lg leading-tight text-slate-900 text-left">{project.name}</h3>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 border-y border-slate-50 py-3">
                                            <div className="text-left">
                                                <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Supervisor</p>
                                                <p className="text-sm font-bold text-slate-900 mt-1 flex items-center gap-1">
                                                    <User className="w-3 h-3 text-slate-300" /> {project.supervisorId}
                                                </p>
                                            </div>
                                            <div className="text-left">
                                                <p className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Started</p>
                                                <p className="text-sm font-bold text-slate-900 mt-1 flex items-center gap-1">
                                                    <Calendar className="w-3 h-3 text-slate-300" /> {new Date(project.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-2 px-2 pb-2">
                                            <div className="text-[9px] font-bold text-slate-300 uppercase font-mono">{project.id.slice(0, 12)}</div>
                                            <div className="flex gap-2 items-center">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-slate-300 hover:text-red-500"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDelete(project.id);
                                                    }}
                                                >
                                                    <Trash className="w-4 h-4" />
                                                </Button>
                                                <div className="text-xs font-bold text-primary flex items-center gap-1">
                                                    Open Dashboard <ChevronRight className="w-3 h-3" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </>
            )}
            <ProjectDialog
                open={isDialogOpen}
                onOpenChange={setIsDialogOpen}
            />
        </div>
    );
}
