'use client';

import { useState } from 'react';
import { Input, Select, Card, CardHeader, CardTitle, CardContent } from '@/components/ui/core';
import { createVendor } from '@/lib/actions/vendor-actions';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export function VendorForm() {
    const router = useRouter();
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setLoading(true);
        setError(null);
        const formData = new FormData(e.currentTarget);

        // Services input is pseudo-handled as comma separated for MVP
        const services = (formData.get('services') as string);
        formData.set('services', services);

        const result = await createVendor(formData);
        setLoading(false);
        if (result?.success) {
            (document.getElementById('vendor-form') as HTMLFormElement).reset();
            router.refresh(); // Refresh to update list if used on same page
        } else {
            setError("Failed to create vendor. Check inputs.");
        }
    }

    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle>Add New Vendor</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} id="vendor-form" className="space-y-4">
                    <div className="space-y-2">
                        <label htmlFor="name" className="text-sm font-medium">Name</label>
                        <Input name="name" placeholder="ABC Interiors" required />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label htmlFor="type" className="text-sm font-medium">Type</label>
                            <Select name="type">
                                <option value="CONTRACTOR">Contractor</option>
                                <option value="DESIGNER">Designer</option>
                                <option value="CARPENTER">Carpenter</option>
                                <option value="ELECTRICIAN">Electrician</option>
                                <option value="PAINTER">Painter</option>
                                <option value="PLUMBER">Plumber</option>
                                <option value="OTHER">Other</option>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <label htmlFor="city" className="text-sm font-medium">City</label>
                            <Input name="city" placeholder="Mumbai" required />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="services" className="text-sm font-medium">Services (comma separated)</label>
                        <Input name="services" placeholder="Civil work, POP, Painting" />
                    </div>

                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <Button type="submit" disabled={loading} className="w-full bg-black text-white hover:bg-gray-800">
                        {loading ? 'Creating...' : 'Create Vendor'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
