'use client'

import dynamic from 'next/dynamic';
import { useState } from 'react';
import { FloorPlan } from '@/lib/types/index';
import { Button } from '@/components/ui/button';
import { Plus, ListFilter, LayoutGrid } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/core';

// Dynamically import the designer to avoid SSR issues with Konva
const FloorPlanDesigner = dynamic(
    () => import('./designer').then((mod) => mod.FloorPlanDesigner),
    {
        ssr: false,
        loading: () => (
            <div className="h-[600px] w-full flex flex-col items-center justify-center bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl">
                <div className="animate-pulse flex flex-col items-center gap-4">
                    <div className="h-12 w-12 bg-slate-200 rounded-full" />
                    <div className="h-4 w-48 bg-slate-200 rounded" />
                </div>
                <p className="text-slate-400 font-medium mt-4">Initializing Drawing Engine...</p>
            </div>
        )
    }
);

export function FloorPlanDesignerWrapper({
    title,
    projectId,
    existingPlans,
    initialPlanId
}: {
    title: string,
    projectId: string,
    existingPlans: FloorPlan[],
    initialPlanId?: string
}) {
    const [view, setView] = useState<'LIST' | 'EDITOR'>(initialPlanId || existingPlans.length === 0 ? 'EDITOR' : 'LIST');
    const [selectedPlan, setSelectedPlan] = useState<FloorPlan | undefined>(
        existingPlans.find(p => p.id === initialPlanId)
    );

    const handleCreateNew = () => {
        setSelectedPlan(undefined);
        setView('EDITOR');
    };

    const handleEditPlan = (plan: FloorPlan) => {
        setSelectedPlan(plan);
        setView('EDITOR');
    };

    if (view === 'LIST') {
        return (
            <div className="space-y-6">
                <div className="flex justify-between">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Project: {title}
                    </h1>
                    <Button onClick={handleCreateNew} className="gap-2 shadow-lg gradient-primary">
                        <Plus className="h-4 w-4" /> Create New Floor Plan
                    </Button>
                </div>

                {existingPlans.length === 0 ? (
                    <div className="p-20 text-center border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                        <div className="bg-white p-4 rounded-full shadow-sm w-fit mx-auto mb-4">
                            <LayoutGrid className="h-10 w-10 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-bold text-slate-800">No floor plans yet</h3>
                        <p className="text-slate-500 max-w-xs mx-auto mt-2">Start by creating your first digital floor plan for this project.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {existingPlans.map((plan) => (
                            <Card key={plan.id} className="hover:shadow-xl transition-all border-slate-200 overflow-hidden cursor-pointer group" onClick={() => handleEditPlan(plan)}>
                                <div className="h-40 bg-slate-100 flex items-center justify-center border-b group-hover:bg-primary/5 transition-colors">
                                    <MapIcon className="h-12 w-12 text-slate-300 group-hover:text-primary/40 transition-colors" />
                                </div>
                                <CardContent className="p-4">
                                    <h3 className="font-bold text-slate-800">{plan.name}</h3>
                                    <div className="flex items-center justify-between mt-2">
                                        <span className="text-xs text-slate-500">{plan.totalArea} Sq.Ft</span>
                                        <span className="text-[10px] text-slate-400">{new Date(plan.updatedAt).toLocaleDateString()}</span>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <FloorPlanDesigner
            projectId={projectId}
            initialData={selectedPlan}
            onSaveSuccess={() => { }} // Could refresh or go back to list
        />
    );
}

const MapIcon = ({ className }: { className?: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z" />
        <path d="M15 5.764v15" /><path d="M9 3.236v15" />
    </svg>
);
