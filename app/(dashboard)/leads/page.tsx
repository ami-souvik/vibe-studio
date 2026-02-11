import { Suspense } from 'react';
import LeadList from '@/components/leads/lead-list';
import { LeadForm } from '@/components/leads/lead-form';
import { Button } from '@/components/ui/button';
import { Package } from 'lucide-react';

export default function LeadsPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-xl md:text-3xl font-bold tracking-tight text-gray-900">Leads</h1>
                <Button variant="default">Export CSV</Button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                <div className="xl:col-span-2 space-y-4">
                    <Suspense fallback={<div className="h-64 bg-gray-100 animate-pulse rounded-lg" />}>
                        <LeadList />
                    </Suspense>
                </div>

                <div className="xl:col-span-1">
                    <LeadForm />
                </div>
            </div>
        </div>
    );
}
