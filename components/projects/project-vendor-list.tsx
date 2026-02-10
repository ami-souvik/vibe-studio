'use client';

import { useState } from 'react';
import { Card, CardHeader, CardContent } from '@/components/ui/core';
import { Button } from '@/components/ui/button';
import { AssignVendorModal } from './assign-vendor-modal';
import { Vendor } from '@/lib/types';

interface ProjectVendorListProps {
    projectId: string;
    projectVendors: any[]; // Using any for the relationship item for MVP
    allVendors: Vendor[];
}

export function ProjectVendorList({ projectId, projectVendors, allVendors }: ProjectVendorListProps) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Filter out already assigned vendors
    const availableVendors = allVendors.filter(
        v => !projectVendors.some(pv => pv.vendorId === v.id)
    );

    return (
        <>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Assigned Vendors</h2>
                <Button variant="outline" className="text-xs" onClick={() => setIsModalOpen(true)}>
                    + Assign Vendor
                </Button>
            </div>

            {projectVendors.length === 0 ? (
                <div className="p-8 text-center bg-gray-50 border border-dashed rounded-lg text-gray-500 text-sm">
                    No vendors assigned to this project yet.
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {projectVendors.map((pv) => (
                        <Card key={pv.vendorId} className="border bg-white">
                            <CardContent className="p-4 flex justify-between items-center">
                                <div>
                                    <div className="font-medium text-gray-900">{pv.vendorName}</div>
                                    <div className="text-xs text-gray-500">{pv.type}</div>
                                </div>
                                <div className="text-xs text-gray-400">
                                    Assigned: {new Date(pv.assignedAt).toLocaleDateString()}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {isModalOpen && (
                <AssignVendorModal
                    projectId={projectId}
                    vendors={availableVendors}
                    onClose={() => setIsModalOpen(false)}
                />
            )}
        </>
    );
}
