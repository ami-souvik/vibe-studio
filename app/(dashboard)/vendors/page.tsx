import { Suspense } from 'react';
import VendorList from '@/components/vendors/vendor-list';
import { VendorForm } from '@/components/vendors/vendor-form';
import { Button } from '@/components/ui/button';

export default function VendorsPage() {
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-xl md:text-3xl font-bold tracking-tight text-gray-900">Vendors</h1>
                <Button variant="default">Import CSV</Button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                <div className="xl:col-span-2 space-y-4">
                    <Suspense fallback={<div className="h-64 bg-gray-100 animate-pulse rounded-lg" />}>
                        <VendorList />
                    </Suspense>
                </div>

                <div className="xl:col-span-1">
                    <div className="sticky top-8">
                        <VendorForm />
                    </div>
                </div>
            </div>
        </div>
    );
}
