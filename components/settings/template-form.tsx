'use client';

import { useState } from 'react';
import { Input, Card, CardHeader, CardContent } from '@/components/ui/core';
import { Button } from '@/components/ui/button';
import { TemplateConfig } from "@/lib/types";
import { saveTemplateConfig } from "@/lib/actions/template-actions";

export function TemplateSettingsForm({ defaultConfig }: { defaultConfig?: TemplateConfig }) {
    const [loading, setLoading] = useState(false);

    async function handleSubmit(formData: FormData) {
        setLoading(true);
        const data = {
            headerText: formData.get('headerText') as string,
            footerText: formData.get('footerText') as string,
            termsConditions: formData.get('termsConditions') as string,
            companyName: formData.get('companyName') as string,
            companyTagline: formData.get('companyTagline') as string,
            companyAddress: formData.get('companyAddress') as string,
            companyPhone: formData.get('companyPhone') as string,
            companyEmail: formData.get('companyEmail') as string,
            companyLogoUrl: formData.get('companyLogoUrl') as string,
        };

        await saveTemplateConfig(data);
        setLoading(false);
        alert('Saved successfully');
    }

    return (
        <form action={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
                <CardHeader>
                    <h3 className="text-lg font-medium">Company Details</h3>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium">Company Name</label>
                            <Input name="companyName" defaultValue={defaultConfig?.companyName} required />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Company Tagline</label>
                            <Input name="companyTagline" defaultValue={defaultConfig?.companyTagline} required />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium">Email</label>
                            <Input name="companyEmail" defaultValue={defaultConfig?.companyEmail} />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Phone</label>
                            <Input name="companyPhone" defaultValue={defaultConfig?.companyPhone} />
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium">Address</label>
                        <Input name="companyAddress" defaultValue={defaultConfig?.companyAddress} placeholder="Full address" />
                    </div>
                    <div>
                        <label className="text-sm font-medium">Logo URL</label>
                        <Input name="companyLogoUrl" defaultValue={defaultConfig?.companyLogoUrl} placeholder="https://example.com/logo.png" />
                    </div>
                    {defaultConfig?.companyLogoUrl && (
                        <div className="pt-4">
                            <label className="text-xs text-muted-foreground uppercase mb-2 block">Logo Preview</label>
                            <div className="p-4 border rounded-lg bg-slate-50 flex items-center justify-center">
                                <img
                                    src={defaultConfig?.companyLogoUrl}
                                    alt="Logo Preview"
                                    className="max-h-20 object-contain"
                                    onError={(e) => e.currentTarget.src = 'https://via.placeholder.com/150?text=Invalid+Logo+URL'}
                                />
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <h3 className="text-lg font-medium">PDF Template Content</h3>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <label className="text-sm font-medium">Header Text</label>
                        <Input name="headerText" defaultValue={defaultConfig?.headerText} placeholder="e.g. Quotation" />
                    </div>
                    <div>
                        <label className="text-sm font-medium">Footer Text</label>
                        <Input name="footerText" defaultValue={defaultConfig?.footerText} placeholder="e.g. Thank you for your business" />
                    </div>
                    <div>
                        <label className="text-sm font-medium">Terms & Conditions</label>
                        <textarea
                            name="termsConditions"
                            rows={14}
                            className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            defaultValue={defaultConfig?.termsConditions}
                        />
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button type="submit" disabled={loading} className="bg-black text-white">
                    {loading ? 'Saving...' : 'Save Configuration'}
                </Button>
            </div>
        </form>
    );
}
