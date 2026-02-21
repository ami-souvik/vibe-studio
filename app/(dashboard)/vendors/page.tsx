import { Suspense } from 'react';
import VendorList from '@/components/vendors/vendor-list';
import { VendorForm } from '@/components/vendors/vendor-form';
import { Button } from '@/components/ui/button';

export default function VendorsPage() {
    return (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-2">
            <div className="xl:col-span-3 space-y-4">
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
    );
}
