'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input, Card, CardHeader, CardContent } from '@/components/ui/core';
import { createQuotationList } from '@/lib/actions/quotation-actions';
import { QuoteType, QuoteSection, QuoteItem, MasterAppSection, MasterAppItem } from '@/lib/types';
import { Trash2, Plus, Save, ChevronDown, ChevronUp } from 'lucide-react';

interface QuotationBuilderProps {
    projectId: string;
    masterSections: MasterAppSection[];
    masterItems: MasterAppItem[];
}

export function QuotationBuilder({ projectId, masterSections, masterItems }: QuotationBuilderProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [sections, setSections] = useState<QuoteSection[]>([
        { id: crypto.randomUUID(), name: 'General', items: [], sectionTotal: 0 }
    ]);
    const [activeType, setActiveType] = useState<QuoteType>('CUSTOMER');

    // Helper to re-calculate item total based on Qty * Price
    // And section totals
    const recalculateSections = (currentSections: QuoteSection[]) => {
        return currentSections.map(section => {
            const updatedItems = section.items.map(item => ({
                ...item,
                total: item.quantity * item.unitPrice
            }));
            const sectionTotal = updatedItems.reduce((sum, item) => sum + item.total, 0);
            return { ...section, items: updatedItems, sectionTotal };
        });
    };

    const handleAddSection = () => {
        setSections([
            ...sections,
            { id: crypto.randomUUID(), name: 'New Section', items: [], sectionTotal: 0 }
        ]);
    };

    const handleRemoveSection = (sectionId: string) => {
        setSections(sections.filter(s => s.id !== sectionId));
    };

    const handleSectionNameChange = (sectionId: string, name: string) => {
        // If name matches a master section, we could potentially auto-fill items? 
        // For now just name update.
        setSections(sections.map(s => s.id === sectionId ? { ...s, name } : s));
    };

    const handleAddItem = (sectionId: string) => {
        setSections(sections.map(s => {
            if (s.id === sectionId) {
                return {
                    ...s,
                    items: [
                        ...s.items,
                        { id: crypto.randomUUID(), name: '', description: '', quantity: 1, unitPrice: 0, total: 0, unitType: 'SqFt' }
                    ]
                };
            }
            return s;
        }));
    };

    const handleRemoveItem = (sectionId: string, itemId: string) => {
        const updatedSections = sections.map(s => {
            if (s.id === sectionId) {
                const newItems = s.items.filter(i => i.id !== itemId);
                const sectionTotal = newItems.reduce((sum, item) => sum + item.total, 0);
                return { ...s, items: newItems, sectionTotal };
            }
            return s;
        });
        setSections(updatedSections);
    };

    const handleItemChange = (sectionId: string, itemId: string, field: keyof QuoteItem, value: any) => {
        const updatedSections = sections.map(s => {
            if (s.id === sectionId) {
                let newItems = s.items.map(item => {
                    if (item.id === itemId) {
                        const updatedItem = { ...item, [field]: value };

                        // Auto-calculate logic
                        if (field === 'length' || field === 'width' || field === 'unitType') {
                            const L = field === 'length' ? Number(value) : (item.length || 0);
                            const W = field === 'width' ? Number(value) : (item.width || 0);
                            const U = field === 'unitType' ? String(value) : (item.unitType || 'SqFt');

                            if (U === 'SqFt' && L > 0 && W > 0) {
                                updatedItem.quantity = L * W;
                            } else if (U === 'Rft' && L > 0) {
                                updatedItem.quantity = L;
                            }
                        }

                        // If selecting from Master Item
                        if (field === 'name') {
                            const masterItem = masterItems.find(mi => mi.name === value);
                            if (masterItem) {
                                updatedItem.description = masterItem.description;
                                updatedItem.unitPrice = masterItem.defaultUnitPrice;
                                updatedItem.unitType = masterItem.unitType;
                            }
                        }

                        updatedItem.total = updatedItem.quantity * updatedItem.unitPrice;
                        return updatedItem;
                    }
                    return item;
                });
                const sectionTotal = newItems.reduce((sum, i) => sum + i.total, 0);
                return { ...s, items: newItems, sectionTotal };
            }
            return s;
        });
        setSections(updatedSections);
    };

    // Pre-fill Section from Master
    const handleMasterSectionSelect = (sectionId: string, masterSectionId: string) => {
        const masterSec = masterSections.find(ms => ms.id === masterSectionId);
        if (masterSec) {
            handleSectionNameChange(sectionId, masterSec.name);
        }
    };

    const calculateGrandTotal = () => {
        return sections.reduce((sum, s) => sum + s.sectionTotal, 0);
    };

    const handleSave = async () => {
        setLoading(true);
        // Filter out empty sections or items if needed? No, let user control.

        await createQuotationList({
            projectId,
            type: activeType,
            version: 1, // TODO: fetch latest version + 1
            sections
        });

        setLoading(false);
        router.push(`/projects/${projectId}`);
        router.refresh();
    };

    return (
        <div className="space-y-6 pb-20">
            {/* Controls */}
            <Card className="sticky top-4 z-10 shadow-md border-b-4 border-b-primary bg-white">
                <CardContent className="p-4 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center space-x-4">
                        <div className="flex bg-gray-100 p-1 rounded-lg">
                            <button
                                onClick={() => setActiveType('CUSTOMER')}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeType === 'CUSTOMER' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                Customer
                            </button>
                            <button
                                onClick={() => setActiveType('VENDOR')}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeType === 'VENDOR' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                Vendor
                            </button>
                        </div>
                        <div className="text-xl font-bold text-gray-900">
                            ₹{calculateGrandTotal().toLocaleString()}
                        </div>
                    </div>
                    <div className="flex space-x-2">
                        <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
                        <Button onClick={handleSave} disabled={loading} className="px-8 bg-black text-white hover:bg-gray-800">
                            {loading ? 'Saving...' : 'Save Quotation'}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Sections */}
            <div className="space-y-6">
                {sections.map((section, sIndex) => (
                    <Card key={section.id} className="border border-gray-200 shadow-sm overflow-hidden">
                        <CardHeader className="bg-gray-50/50 border-b p-4 flex flex-row items-center justify-between">
                            <div className="flex items-center gap-2 flex-1">
                                <Input
                                    value={section.name}
                                    onChange={(e) => handleSectionNameChange(section.id, e.target.value)}
                                    className="font-semibold text-lg bg-transparent border-transparent hover:border-gray-300 focus:bg-white w-full max-w-md"
                                    placeholder="Section Name"
                                    list={`sections-${section.id}`}
                                />
                                <datalist id={`sections-${section.id}`}>
                                    {masterSections.map(ms => <option key={ms.id} value={ms.name} />)}
                                </datalist>
                            </div>
                            <div className="flex items-center gap-4">
                                <span className="font-medium text-gray-900">₹{section.sectionTotal.toLocaleString()}</span>
                                <button onClick={() => handleRemoveSection(section.id)} className="text-gray-400 hover:text-red-500">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 text-gray-500 border-b">
                                        <tr>
                                            <th className="text-left py-2 px-4 font-medium w-[25%]">Item</th>
                                            <th className="text-left py-2 px-4 font-medium w-[20%]">Desc</th>
                                            <th className="text-right py-2 px-2 font-medium w-[8%]">L</th>
                                            <th className="text-right py-2 px-2 font-medium w-[8%]">W</th>
                                            <th className="text-left py-2 px-2 font-medium w-[10%]">Unit</th>
                                            <th className="text-right py-2 px-2 font-medium w-[10%]">Price</th>
                                            <th className="text-right py-2 px-2 font-medium w-[8%]">Qty</th>
                                            <th className="text-right py-2 px-4 font-medium w-[10%]">Total</th>
                                            <th className="w-[5%]"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {section.items.map((item) => (
                                            <tr key={item.id} className="group hover:bg-gray-50/50">
                                                <td className="p-2 pl-4">
                                                    <Input
                                                        value={item.name}
                                                        onChange={(e) => handleItemChange(section.id, item.id, 'name', e.target.value)}
                                                        className="h-8 shadow-none border-gray-200"
                                                        placeholder="Item Name"
                                                        list={`items-${section.id}`}
                                                    />
                                                    <datalist id={`items-${section.id}`}>
                                                        {masterItems.map(mi => <option key={mi.id} value={mi.name}>{mi.description}</option>)}
                                                    </datalist>
                                                </td>
                                                <td className="p-2">
                                                    <Input
                                                        value={item.description || ''}
                                                        onChange={(e) => handleItemChange(section.id, item.id, 'description', e.target.value)}
                                                        className="h-8 shadow-none border-gray-200 text-xs"
                                                        placeholder="Details..."
                                                    />
                                                </td>
                                                <td className="p-2"><Input value={item.length || ''} type="number" onChange={(e) => handleItemChange(section.id, item.id, 'length', e.target.value)} className="h-8 shadow-none border-gray-200 text-right" /></td>
                                                <td className="p-2"><Input value={item.width || ''} type="number" onChange={(e) => handleItemChange(section.id, item.id, 'width', e.target.value)} className="h-8 shadow-none border-gray-200 text-right" /></td>
                                                <td className="p-2">
                                                    <select
                                                        value={item.unitType}
                                                        onChange={(e) => handleItemChange(section.id, item.id, 'unitType', e.target.value)}
                                                        className="h-8 w-full rounded-md border border-gray-200 text-xs bg-white px-2"
                                                    >
                                                        <option value="SqFt">Sq.Ft</option>
                                                        <option value="Rft">Rft</option>
                                                        <option value="Nos">Nos</option>
                                                        <option value="LumpSum">LS</option>
                                                    </select>
                                                </td>
                                                <td className="p-2"><Input value={item.unitPrice} type="number" onChange={(e) => handleItemChange(section.id, item.id, 'unitPrice', Number(e.target.value))} className="h-8 shadow-none border-gray-200 text-right" /></td>
                                                <td className="p-2"><Input value={item.quantity} type="number" onChange={(e) => handleItemChange(section.id, item.id, 'quantity', Number(e.target.value))} className="h-8 shadow-none border-gray-200 text-right font-medium bg-gray-50" /></td>
                                                <td className="p-2 pr-4 text-right font-medium">₹{item.total.toLocaleString()}</td>
                                                <td className="p-2 text-center">
                                                    <button onClick={() => handleRemoveItem(section.id, item.id)} className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                <div className="p-2 border-t bg-gray-50/30">
                                    <Button variant="ghost" onClick={() => handleAddItem(section.id)} className="text-xs h-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                                        <Plus className="h-3 w-3 mr-1" /> Add Line Item
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                <Button onClick={handleAddSection} variant="outline" className="w-full h-12 border-dashed border-2 hover:border-gray-400 hover:bg-gray-50 text-gray-500">
                    <Plus className="h-4 w-4 mr-2" /> Add Section
                </Button>
            </div>
        </div>
    );
}
