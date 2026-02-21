import { Suspense } from 'react';
import LeadList from '@/components/leads/lead-list';
import { LeadForm } from '@/components/leads/lead-form';

export default function LeadsPage() {
    return (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-2">
            <div className="xl:col-span-3 space-y-2">
                <Suspense fallback={<div className="h-64 bg-gray-100 animate-pulse rounded-lg" />}>
                    <LeadList />
                </Suspense>
            </div>

            <div className="xl:col-span-1">
                <LeadForm />
            </div>
        </div>
    );
}
