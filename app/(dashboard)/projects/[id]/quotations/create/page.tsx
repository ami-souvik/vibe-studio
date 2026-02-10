import { getProjectById } from '@/lib/actions/project-actions';
import { getMasterSections, getMasterItems } from '@/lib/actions/catalog-actions';
import { QuotationBuilder } from '@/components/quotations/quotation-builder';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default async function CreateQuotationPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const project = await getProjectById(id);
    const masterSections = await getMasterSections();
    const masterItems = await getMasterItems();

    if (!project) {
        return <div>Project not found</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center space-x-4 mb-6">
                <Link href={`/projects/${id}`} className="text-gray-500 hover:text-gray-900 transition-colors">
                    <ArrowLeft className="h-5 w-5" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900">Create Quotation</h1>
                    <p className="text-sm text-gray-500">Project: {project.name}</p>
                </div>
            </div>

            <QuotationBuilder
                projectId={id}
                masterSections={masterSections}
                masterItems={masterItems}
            />
        </div>
    );
}
