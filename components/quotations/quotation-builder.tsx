'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input, Card, CardHeader, CardContent } from '@/components/ui/core';
import { createQuotationList, updateQuotation } from '@/lib/actions/quotation-actions';
import { QuoteType, QuoteSection, QuoteItem, MasterAppSection, MasterAppItem, Quotation } from '@/lib/types';
import { Trash2, Plus, Save, ChevronDown, ChevronUp, Layers, Package } from 'lucide-react';
import { CatalogPicker } from './catalog-picker';

interface QuotationBuilderProps {
    projectId: string;
    masterSections: MasterAppSection[];
    masterItems: MasterAppItem[];
    initialData?: Quotation;
}

export function QuotationBuilder({ projectId, masterSections, masterItems, initialData }: QuotationBuilderProps) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [sections, setSections] = useState<QuoteSection[]>(initialData?.sections || [
        { id: crypto.randomUUID(), name: 'General', items: [], sectionTotal: 0 }
    ]);
    const [activeType, setActiveType] = useState<QuoteType>(initialData?.type || 'CUSTOMER');


    const handleSave = async () => {
        setLoading(true);

        if (initialData?.id) {
            await updateQuotation(projectId, initialData.id, {
                sections,
                type: activeType,
                totalAmount: calculateGrandTotal()
            });
        } else {
            await createQuotationList({
                projectId,
                type: activeType,
                version: 1,
                sections
            });
        }

        setLoading(false);
        router.push(`/projects/${projectId}`);
        router.refresh();
    };

    // Helper to re-calculate item total based on Qty * Price
    // And section totals
    const recalculateSections = (currentSections: QuoteSection[], type: QuoteType) => {
        return currentSections.map(section => {
            const updatedItems = section.items.map(item => ({
                ...item,
                total: item.quantity * (type === 'VENDOR' ? (item.vendorPrice || 0) : item.unitPrice)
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
                        { id: crypto.randomUUID(), name: '', description: '', quantity: 1, unitPrice: 0, vendorPrice: 0, total: 0, unitType: 'SqFt' }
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

                            if ((U === 'SqFt' || U === 'SqM') && L > 0 && W > 0) {
                                updatedItem.quantity = Math.round(L * W * 100) / 100;
                            } else if (U === 'Rft' && L > 0) {
                                updatedItem.quantity = Math.round(L * 100) / 100;
                            }
                        }

                        // If selecting from Master Item
                        if (field === 'name') {
                            const masterItem = masterItems.find(mi => mi.name === value);
                            if (masterItem) {
                                updatedItem.description = masterItem.description;
                                updatedItem.unitPrice = masterItem.defaultUnitPrice;
                                updatedItem.vendorPrice = masterItem.defaultVendorPrice || 0;
                                updatedItem.unitType = masterItem.unitType;
                            }
                        }

                        const priceToUse = activeType === 'VENDOR' ? (updatedItem.vendorPrice || 0) : updatedItem.unitPrice;
                        updatedItem.total = Math.round(updatedItem.quantity * priceToUse * 100) / 100;
                        console.log('updatedItem', updatedItem);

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

    // Pre-fill Section from Master (Legacy Renaming)
    const handleMasterSectionSelect = (sectionId: string, masterSectionId: string) => {
        const masterSec = masterSections.find(ms => ms.id === masterSectionId);
        if (masterSec) {
            handleSectionNameChange(sectionId, masterSec.name);
        }
    };

    const handleAddCatalogSection = (masterSection: any) => {
        // Find related items from master catalog
        const relatedItems = masterItems.filter(mi => mi.categoryId === masterSection.id);

        const newSectionId = crypto.randomUUID();
        const newItems: QuoteItem[] = relatedItems.map(mi => ({
            id: crypto.randomUUID(),
            name: mi.name,
            description: mi.description,
            quantity: 1,
            unitPrice: mi.defaultUnitPrice,
            vendorPrice: mi.defaultVendorPrice || 0,
            unitType: mi.unitType as any,
            total: 1 * (activeType === 'VENDOR' ? (mi.defaultVendorPrice || 0) : mi.defaultUnitPrice),
            length: 0,
            width: 0
        }));

        const sectionTotal = newItems.reduce((sum, i) => sum + i.total, 0);

        setSections([
            ...sections,
            {
                id: newSectionId,
                name: masterSection.name,
                items: newItems,
                sectionTotal
            }
        ]);
    };

    const handleAddCatalogItem = (sectionId: string, masterItem: any) => {
        setSections(sections.map(s => {
            if (s.id === sectionId) {
                const newItem: QuoteItem = {
                    id: crypto.randomUUID(),
                    name: masterItem.name,
                    description: masterItem.description,
                    quantity: 1,
                    unitPrice: masterItem.defaultUnitPrice,
                    vendorPrice: masterItem.defaultVendorPrice || 0,
                    unitType: masterItem.unitType,
                    total: 1 * (activeType === 'VENDOR' ? (masterItem.defaultVendorPrice || 0) : masterItem.defaultUnitPrice),
                    length: 0,
                    width: 0
                };
                const newItems = [...s.items, newItem];
                const sectionTotal = newItems.reduce((sum, i) => sum + i.total, 0);
                return { ...s, items: newItems, sectionTotal };
            }
            return s;
        }));
    };

    const calculateGrandTotal = () => {
        return sections.reduce((sum, s) => sum + s.sectionTotal, 0);
    };


    return (
        <div className="space-y-6 pb-20">
            {/* Controls */}
            <Card className="sticky top-4 z-10 shadow-md border-b-4 border-b-primary bg-white">
                <CardContent className="p-4 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center space-x-4">
                        <div className="flex bg-gray-100 p-1 rounded-lg">
                            <button
                                onClick={() => {
                                    setActiveType('CUSTOMER');
                                    setSections(recalculateSections(sections, 'CUSTOMER'));
                                }}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${activeType === 'CUSTOMER' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
                            >
                                Customer
                            </button>
                            <button
                                onClick={() => {
                                    setActiveType('VENDOR');
                                    setSections(recalculateSections(sections, 'VENDOR'));
                                }}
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
                        <CardHeader className="bg-gray-50/50 border-b p-1 flex flex-row items-center justify-between">
                            <div className="flex items-center gap-2">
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
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-900">₹{section.sectionTotal.toLocaleString()}</span>
                                <button onClick={() => handleRemoveSection(section.id)} className="p-2 text-gray-400 hover:text-red-500">
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="min-w-[800px] text-sm">
                                    <thead className="bg-gray-50 text-gray-500 border-b">
                                        <tr className='w-full'>
                                            <th className="text-left py-2 md:px-2 font-medium w-[20%]">Item</th>
                                            <th className="text-left py-2 md:px-2 font-medium w-[15%]">Desc</th>
                                            <th className="text-right py-2 md:px-2 font-medium w-[7%]">L</th>
                                            <th className="text-right py-2 md:px-2 font-medium w-[7%]">W</th>
                                            <th className="text-left py-2 md:px-2 font-medium w-[8%]">Unit</th>
                                            <th className="text-right py-2 md:px-2 font-medium w-[10%]">Unit Price</th>
                                            <th className="text-right py-2 md:px-2 font-medium w-[10%]">Vendor Price</th>
                                            <th className="text-right py-2 md:px-2 font-medium w-[8%]">Qty</th>
                                            <th className="text-right py-2 md:px-2 font-medium w-[10%]">Total</th>
                                            <th className="w-[5%]"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {section.items.map((item) => (
                                            <tr key={item.id} className="group hover:bg-gray-50/50">
                                                <td>
                                                    <input
                                                        value={item.name}
                                                        onChange={(e) => handleItemChange(section.id, item.id, 'name', e.target.value)}
                                                        className="h-8 w-full shadow-none border border-gray-200 p-0 md:px-2 md:py-2"
                                                        placeholder="Item Name"
                                                        list={`items-${section.id}`}
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        value={item.description || ''}
                                                        onChange={(e) => handleItemChange(section.id, item.id, 'description', e.target.value)}
                                                        className="h-8 w-full shadow-none border border-gray-200 p-0 md:px-2 md:py-2"
                                                        placeholder="Details..."
                                                        list={`items-${section.id}`}
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        value={item.length || ''}
                                                        type="number"
                                                        onChange={(e) => handleItemChange(section.id, item.id, 'length', e.target.value)}
                                                        className="h-8 w-full text-right shadow-none border border-gray-200 p-0 md:px-2 md:py-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                        placeholder="Length"
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        value={item.width || ''}
                                                        type="number"
                                                        onChange={(e) => handleItemChange(section.id, item.id, 'width', e.target.value)}
                                                        className="h-8 w-full text-right shadow-none border border-gray-200 p-0 md:px-2 md:py-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                        placeholder="Width"
                                                    />
                                                </td>
                                                <td>
                                                    <select
                                                        value={item.unitType}
                                                        onChange={(e) => handleItemChange(section.id, item.id, 'unitType', e.target.value)}
                                                        className="h-8 w-full border border-gray-200 p-0 md:px-2 md:py-1"
                                                    >
                                                        <option value="SqFt">Sq. Ft.</option>
                                                        <option value="SqM">Sq. M.</option>
                                                        <option value="Rft">Rft</option>
                                                        <option value="Nos">Nos</option>
                                                        <option value="LumpSum">LS</option>
                                                    </select>
                                                </td>
                                                <td>
                                                    <input
                                                        value={item.unitPrice}
                                                        type="number"
                                                        onChange={(e) => handleItemChange(section.id, item.id, 'unitPrice', Number(e.target.value))}
                                                        className={`h-8 w-full text-right shadow-none border border-gray-200 p-0 md:px-2 md:py-2  [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${activeType === 'CUSTOMER' ? 'bg-blue-50/30' : ''}`}
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        value={item.vendorPrice || 0}
                                                        type="number"
                                                        onChange={(e) => handleItemChange(section.id, item.id, 'vendorPrice', Number(e.target.value))}
                                                        className={`h-8 w-full text-right shadow-none border border-gray-200 p-0 md:px-2 md:py-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${activeType === 'VENDOR' ? 'bg-orange-50/30' : ''}`}
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        value={item.quantity}
                                                        type="number"
                                                        onChange={(e) => handleItemChange(section.id, item.id, 'quantity', Number(e.target.value))}
                                                        className="h-8 w-full text-right shadow-none border border-gray-200 p-0 md:px-2 md:py-2 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                                    />
                                                </td>
                                                <td className="w-full text-right font-medium p-0 md:px-2">₹{item.total.toLocaleString()}</td>
                                                <td className="text-center px-2 md:px-3">
                                                    <button onClick={() => handleRemoveItem(section.id, item.id)} className="text-gray-300 hover:text-red-500 opacity-100 md:opacity-0 group-hover:opacity-100 transition-opacity">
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
                                    <div className="inline-block ml-4">
                                        <CatalogPicker
                                            title="Select Item from Catalog"
                                            triggerLabel="Pick Item"
                                            items={masterItems}
                                            onSelect={(item) => handleAddCatalogItem(section.id, item)}
                                            type="item"
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                <div className="w-full grid grid-cols-2 gap-4">
                    <Button variant="outline" size="sm" onClick={handleAddSection} className="py-2">
                        <Plus className="h-4 w-4" /> CREATE NEW SECTION
                    </Button>
                    <CatalogPicker
                        title="Select Section from Catalog"
                        triggerLabel="ADD FROM CATALOG"
                        items={masterSections}
                        onSelect={handleAddCatalogSection}
                        type="section"
                    />
                </div>
            </div>
        </div>
    );
}

