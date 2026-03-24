"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Project } from "@/types";
import { Plus } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default function ProjectsPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/projects")
            .then(res => res.json())
            .then(data => {
                setProjects(data);
                setLoading(false);
            });
    }, []);

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">All Projects</h2>
                <Button asChild>
                    <Link href="/projects/new">
                        <Plus className="w-4 h-4 mr-2" />
                        New Project
                    </Link>
                </Button>
            </div>

            <div className="border rounded-xl bg-card/50 overflow-hidden">
                <Table>
                    <TableHeader className="bg-card">
                        <TableRow>
                            <TableHead>Project Name</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Supervisor</TableHead>
                            <TableHead>Created</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={5} className="text-center">Loading...</TableCell></TableRow>
                        ) : projects.length === 0 ? (
                            <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground">No projects found.</TableCell></TableRow>
                        ) : (
                            projects.map(project => (
                                <TableRow key={project.id}>
                                    <TableCell className="font-medium">{project.name}</TableCell>
                                    <TableCell>
                                        <Badge variant={project.status === 'completed' ? 'default' : 'secondary'}>
                                            {project.status.replace("_", " ")}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{project.supervisorId}</TableCell>
                                    <TableCell>{new Date(project.createdAt).toLocaleDateString()}</TableCell>
                                    <TableCell>
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href={`/projects/${project.id}`}>View</Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
