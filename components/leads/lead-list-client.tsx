'use client';

import { Lead } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { ConvertLeadModal } from '@/components/leads/convert-modal';
import Link from 'next/link';
import { deleteLead } from '@/lib/actions/lead-actions';
import { Trash2 } from 'lucide-react';

export function LeadListClient({ leads }: { leads: Lead[] }) {
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

    async function handleDelete(id: string) {
        if (confirm('Are you sure you want to delete this lead?')) {
            await deleteLead(id);
        }
    }

    if (leads.length === 0) {
        return (
            <div className="text-center p-12 bg-gray-50 rounded-lg border-2 border-dashed">
                <h3 className="text-lg font-medium text-gray-900">No leads found</h3>
                <p className="mt-1 text-sm text-gray-500">Get started by creating a new lead.</p>
            </div>
        );
    }

    return (
        <>
            {selectedLead && (
                <ConvertLeadModal lead={selectedLead} onClose={() => setSelectedLead(null)} />
            )}

            <div className="overflow-x-auto rounded-lg border bg-white">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-400 uppercase text-xs">
                        <tr>
                            <th className="p-2">Name</th>
                            <th className="p-2">Contact</th>
                            <th className="p-2">Property / Location</th>
                            <th className="p-2">Budget</th>
                            <th className="p-2">Source</th>
                            <th className="p-2">Status</th>
                            <th className="p-2">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {leads.map((lead) => (
                            <tr key={lead.id} className="hover:bg-gray-50 transition-colors">
                                <td className="p-2 font-medium text-gray-900">
                                    {lead.name}
                                </td>
                                <td className="p-2">
                                    <div className="font-medium text-gray-900">{lead.phone}</div>
                                </td>
                                <td className="p-2 text-gray-600">
                                    {lead.propertyType || 'N/A'} <span className="text-gray-400">•</span> {lead.city}
                                </td>
                                <td className="p-2">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                        {lead.budgetRange || 'TBD'}
                                    </span>
                                </td>
                                <td className="p-2">
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border text-gray-800">
                                        {lead.source}
                                    </span>
                                </td>
                                <td className="p-2">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${lead.status === 'NEW' ? 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-700/10' :
                                        lead.status === 'CONVERTED' ? 'bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-700/10' :
                                            'bg-gray-50 text-gray-600 ring-1 ring-inset ring-gray-500/10'
                                        }`}>
                                        {lead.status}
                                    </span>
                                </td>
                                <td className="p-2 whitespace-nowrap flex items-center space-x-2">
                                    {lead.status === 'CONVERTED' ? (
                                        <Link href="/projects" className="underline text-xs text-teal-600 hover:text-teal-800 font-medium">
                                            PROJECT
                                        </Link>
                                    ) : (
                                        <Button
                                            variant="ghost"
                                            onClick={() => setSelectedLead(lead)}
                                            className="underline text-xs p-0"
                                        >
                                            CONVERT
                                        </Button>
                                    )}
                                    <button
                                        onClick={() => handleDelete(lead.id)}
                                        className="text-gray-400 hover:text-red-600 transition-colors p-1"
                                        title="Delete Lead"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
