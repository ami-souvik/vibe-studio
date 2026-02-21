import { Suspense } from 'react';
import ProjectList from '@/components/projects/project-list';

export default function ProjectsPage() {
    return (
        <div className="bg-white rounded-lg">
            <Suspense fallback={<div className="p-12 text-center text-gray-500">Loading projects...</div>}>
                <ProjectList />
            </Suspense>
        </div>
    );
}
