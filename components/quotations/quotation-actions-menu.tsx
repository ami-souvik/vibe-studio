'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2 } from 'lucide-react';
import { deleteQuotation } from '@/lib/actions/quotation-actions';
import { toast } from 'sonner';

interface QuotationActionsMenuProps {
    projectId: string;
    quotationId: string;
}

export function QuotationActionsMenu({ projectId, quotationId }: QuotationActionsMenuProps) {
    const router = useRouter();
    const [isPending, startTransition] = useTransition();

    const handleEdit = () => {
        router.push(`/projects/${projectId}/quotations/${quotationId}/edit`);
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this quotation? This action cannot be undone.')) {
            return;
        }

        startTransition(async () => {
            try {
                const result = await deleteQuotation(projectId, quotationId);
                if (result.success) {
                    toast.success('Quotation deleted successfully');
                    router.refresh();
                } else {
                    toast.error('Failed to delete quotation');
                }
            } catch (error) {
                toast.error('An error occurred');
            }
        });
    };

    return (
        <div className="flex items-center space-x-1">
            <Button
                variant="ghost"
                size="icon"
                onClick={handleEdit}
                className="hover:bg-blue-50 hover:text-blue-600 transition-colors"
                title="Edit Quotation"
            >
                <Pencil className="h-4 w-4" />
            </Button>
            <Button
                variant="ghost"
                size="icon"
                onClick={handleDelete}
                disabled={isPending}
                className="hover:bg-red-50 hover:text-red-600 transition-colors"
                title="Delete Quotation"
            >
                <Trash2 className="h-4 w-4" />
            </Button>
        </div>
    );
}
