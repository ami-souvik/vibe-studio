'use client';

import { useState } from 'react';
import { Input, Card, CardHeader, CardTitle, CardContent } from '@/components/ui/core';
import { createProjectFromLead } from '@/lib/actions/project-actions';
import { useRouter } from 'next/navigation';
import { Lead } from '@/lib/types';
import { Button } from '@/components/ui/button';

interface ConvertLeadModalProps {
    lead: Lead;
    onClose: () => void;
}

export function ConvertLeadModal({ lead, onClose }: ConvertLeadModalProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const formData = new FormData(e.currentTarget);
        const data = {
            leadId: lead.id,
            name: formData.get('name') as string,
            clientName: formData.get('clientName') as string,
            budget: parseFloat(formData.get('budget') as string) || 0,
        };

        const result = await createProjectFromLead(data);

        setLoading(false);
        if (result?.success) {
            onClose();
            router.push(`/projects/${result.projectId}`);
        } else {
            if (typeof result?.error === 'string') {
                setError(result.error);
            } else {
                setError(JSON.stringify(result?.error));
            }
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <Card className="w-full max-w-md bg-white shadow-xl">
                <CardHeader className="border-b">
                    <CardTitle>Convert Lead to Project</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <label htmlFor="clientName" className="text-sm font-medium">Client Name</label>
                            <Input name="clientName" defaultValue={lead.name} required />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="name" className="text-sm font-medium">Project Name</label>
                            <Input name="name" placeholder={`${lead.name}'s Residence`} defaultValue={`${lead.name}'s Residence`} required />
                        </div>

                        <div className="space-y-2">
                            <label htmlFor="budget" className="text-sm font-medium">Budget (₹)</label>
                            <Input name="budget" type="number" step="1000" placeholder="0" required />
                        </div>

                        {error && <p className="text-red-500 text-sm">{error}</p>}

                        <div className="flex justify-end space-x-2 pt-4">
                            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-700 text-white">
                                {loading ? 'Converting...' : 'Create Project'}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
