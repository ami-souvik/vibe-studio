'use client';

import { useState } from 'react';
import { Select, Card, CardHeader, CardContent } from '@/components/ui/core';
import { Button } from '@/components/ui/button';
import { assignVendorToProject } from '@/lib/actions/project-vendor-actions';
import { Vendor } from '@/lib/types';
import { useRouter } from 'next/navigation';

export function AssignVendorModal({ projectId, vendors, onClose }: { projectId: string, vendors: Vendor[], onClose: () => void }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [selectedVendorId, setSelectedVendorId] = useState('');

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!selectedVendorId) return;

        setLoading(true);
        const vendor = vendors.find(v => v.id === selectedVendorId);
        if (vendor) {
            await assignVendorToProject(projectId, vendor.id, vendor.name, vendor.type);
            router.refresh();
            onClose();
        }
        setLoading(false);
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <Card className="w-full max-w-sm bg-white">
                <CardHeader className="border-b">
                    <div className="font-semibold text-lg">Assign Vendor</div>
                </CardHeader>
                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Select Vendor</label>
                            <Select
                                value={selectedVendorId}
                                onChange={(e) => setSelectedVendorId(e.target.value)}
                                required
                            >
                                <option value="">Choose a vendor...</option>
                                {vendors.map(v => (
                                    <option key={v.id} value={v.id}>{v.name} ({v.type})</option>
                                ))}
                            </Select>
                        </div>

                        <div className="flex justify-end space-x-2 pt-4">
                            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading || !selectedVendorId} className="bg-black text-white">
                                {loading ? 'Assigning...' : 'Assign'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
