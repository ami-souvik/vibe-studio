import { getQuotationById } from '@/lib/actions/quotation-actions';
import { getMasterSections, getMasterItems } from '@/lib/actions/catalog-actions';
import { QuotationBuilder } from '@/components/quotations/quotation-builder';
import { notFound } from 'next/navigation';

interface EditQuotationPageProps {
    params: Promise<{
        id: string;
        quoteId: string;
    }>;
}

export default async function EditQuotationPage({ params }: EditQuotationPageProps) {
    const { id: projectId, quoteId } = await params;

    const [quotation, masterSections, masterItems] = await Promise.all([
        getQuotationById(projectId, quoteId),
        getMasterSections(),
        getMasterItems()
    ]);

    if (!quotation) {
        notFound();
    }

    return (
        <div className="container mx-auto py-6 max-w-5xl">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900">Edit Quotation</h1>
                <p className="text-gray-500">Update quotation details, sections, and items.</p>
            </div>

            <QuotationBuilder
                projectId={projectId}
                masterSections={masterSections}
                masterItems={masterItems}
                initialData={quotation}
            />
        </div>
    );
}
