'use client';

import { useState } from 'react';
import { Input, Select, Card, CardHeader, CardTitle, CardContent } from '@/components/ui/core';
import { createLead } from '@/lib/actions/lead-actions';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';

function SubmitButton() {
    const { pending } = useFormStatus();
    return (
        <Button
            type="submit"
            disabled={pending}
            className="w-full bg-black text-white hover:bg-gray-800"
        >
            {pending ? 'Creating...' : 'Create Lead'}
        </Button>
    );
}

export function LeadForm() {
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(formData: FormData) {
        const result = await createLead(formData);
        if (result?.error) {
            if (typeof result.error === 'string') {
                setError(result.error);
            } else {
                setError(Object.values(result.error).flat().join(', '));
            }
        } else {
            setError(null);
            // Ideally close modal or reset form here
            (document.getElementById('lead-form') as HTMLFormElement).reset();
        }
    }

    return (
        <div>
            <h3 className="text-lg uppercase font-bold border-b">Add New Lead</h3>
            <form action={handleSubmit} id="lead-form" className="space-y-4">
                <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium">Name</label>
                    <Input name="name" placeholder="John Doe" required />
                    <label htmlFor="phone" className="text-sm font-medium">Phone</label>
                    <Input name="phone" placeholder="+91 98765 43210" required />
                    <label htmlFor="city" className="text-sm font-medium">City</label>
                    <Input name="city" placeholder="Mumbai" required />
                    <label htmlFor="source" className="text-sm font-medium">Source</label>
                    <Select name="source">
                        <option value="WEBSITE">Website</option>
                        <option value="WHATSAPP">WhatsApp</option>
                        <option value="PHONE">Phone</option>
                    </Select>
                </div>

                <div className="space-y-2">
                    <label htmlFor="budgetRange" className="text-sm font-medium">Budget Range (Optional)</label>
                    <Input name="budgetRange" placeholder="e.g. 5-10 Lakhs" />
                </div>

                <div className="space-y-2">
                    <label htmlFor="propertyType" className="text-sm font-medium">Property Type (Optional)</label>
                    <Input name="propertyType" placeholder="e.g. 2BHK Apartment" />
                </div>

                {error && <p className="text-red-500 text-sm">{error}</p>}

                <div className="pb-4">
                    <SubmitButton />
                </div>
            </form>
        </div>
    );
}
