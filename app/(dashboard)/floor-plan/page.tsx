import { Suspense } from 'react';
import { getProjects } from '@/lib/actions/project-actions';
import { getProjectFloorPlans } from '@/lib/actions/floor-plan-actions';
import { FloorPlanDesignerWrapper } from '@/components/floor-plan/designer-wrapper';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/core';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { LayoutGrid, Map as MapIcon, Plus } from 'lucide-react';

export default async function FloorPlanPage({
    searchParams
}: {
    searchParams: Promise<{ projectId?: string, id?: string }>
}) {
    const params = await searchParams;
    const { projectId, id } = params;

    const projects = await getProjects();

    if (!projectId) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                    <Card key={project.id} className="hover:shadow-lg transition-all border-slate-200 group overflow-hidden">
                        <CardHeader className="bg-slate-50/50 group-hover:bg-primary/5 transition-colors">
                            <CardTitle className="text-lg">{project.name}</CardTitle>
                            <div className="text-xs text-slate-500">Client: {project.clientName}</div>
                        </CardHeader>
                        <CardContent className="p-4 pt-6 flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Status: {project.status}</span>
                                <Link href={`/floor-plan?projectId=${project.id}`}>
                                    <Button size="sm" className="gap-2">
                                        <Plus className="h-4 w-4" /> Start Design
                                    </Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        );
    }

    // If projectId is present, we provide a list of floor plans or the editor
    const existingPlans = await getProjectFloorPlans(projectId);
    const selectedProject = projects.find(p => p.id === projectId);

    return (
        <div className="space-y-6">
            <Suspense fallback={<div>Loading Designer...</div>}>
                <FloorPlanDesignerWrapper
                    title={selectedProject?.name || 'Untitled'}
                    projectId={projectId}
                    existingPlans={existingPlans}
                    initialPlanId={id}
                />
            </Suspense>
        </div>
    );
}
