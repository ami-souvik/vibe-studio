import { Suspense } from 'react';
import ProjectList from '@/components/projects/project-list';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function ProjectsPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-xl md:text-3xl font-bold tracking-tight text-gray-900">Projects</h1>
                <Link href="/leads">
                    <Button variant="outline">New Project (from Lead)</Button>
                </Link>
            </div>

            <div className="bg-white rounded-lg">
                <Suspense fallback={<div className="p-12 text-center text-gray-500">Loading projects...</div>}>
                    <ProjectList />
                </Suspense>
            </div>
        </div>
    );
}
