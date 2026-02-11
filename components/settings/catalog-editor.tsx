'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Input, Card, CardHeader, CardContent } from '@/components/ui/core';
import { Button } from '@/components/ui/button';
import { MasterAppSection, MasterAppItem } from '@/lib/types';
import { createMasterSection, createMasterItem, deleteMasterItem } from '@/lib/actions/catalog-actions';
import { ChevronDown, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function CatalogEditor({ initialSections, initialItems }: { initialSections: MasterAppSection[], initialItems: MasterAppItem[] }) {
    const router = useRouter();
    const [sections, setSections] = useState(initialSections);
    const [items, setItems] = useState(initialItems);
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(initialSections.map(s => s.id)));

    // Form States
    const [newSectionName, setNewSectionName] = useState('');
    const [newItem, setNewItem] = useState({ name: '', description: '', unitType: 'SqFt', defaultUnitPrice: 0, defaultVendorPrice: 0, categoryId: '' });

    async function handleAddSection() {
        if (!newSectionName) return;

        await createMasterSection(newSectionName);
        setNewSectionName('');
        router.refresh(); // fetch updated lists
    }

    async function handleAddItem() {
        if (!newItem.name || !newItem.categoryId) return;

        await createMasterItem(newItem);
        setNewItem({ name: '', description: '', unitType: 'SqFt', defaultUnitPrice: 0, defaultVendorPrice: 0, categoryId: '' });
        router.refresh();
    }

    async function handleDeleteItem(id: string) {
        if (confirm('Delete this item?')) {
            await deleteMasterItem(id);
            router.refresh();
        }
    }

    const toggleSection = (sectionId: string) => {
        const next = new Set(expandedSections);
        if (next.has(sectionId)) {
            next.delete(sectionId);
        } else {
            next.add(sectionId);
        }
        setExpandedSections(next);
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Catalog List - 2/3 width */}
            <div className="md:col-span-2 space-y-4">
                <Card className="shadow-sm border-slate-200">
                    <CardHeader className="bg-slate-50/50 border-b">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-slate-900">Master Catalog</h3>
                            <div className="text-xs text-slate-500 font-normal">
                                {sections.length} Sections • {items.length} Items
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="divide-y divide-slate-100">
                            {sections.length === 0 ? (
                                <div className="p-12 text-center text-slate-500 italic">
                                    No sections added yet. Start by adding a section from the right.
                                </div>
                            ) : (
                                sections.map(s => {
                                    const isExpanded = expandedSections.has(s.id);
                                    const sectionItems = items.filter(item => item.categoryId === s.id);

                                    return (
                                        <div key={s.id} className="group">
                                            {/* Section Header */}
                                            <div
                                                className={cn(
                                                    "flex items-center justify-between p-3 cursor-pointer hover:bg-slate-50 transition-colors",
                                                    isExpanded && "bg-slate-50/50"
                                                )}
                                                onClick={() => toggleSection(s.id)}
                                            >
                                                <div className="flex items-center gap-3">
                                                    {isExpanded ? (
                                                        <ChevronDown className="h-4 w-4 text-slate-400" />
                                                    ) : (
                                                        <ChevronRight className="h-4 w-4 text-slate-400" />
                                                    )}
                                                    <span className="font-semibold text-slate-800">{s.name}</span>
                                                    <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-full font-bold">
                                                        {sectionItems.length}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Nested Items */}
                                            {isExpanded && (
                                                <div className="bg-white border-t border-slate-50">
                                                    {sectionItems.length === 0 ? (
                                                        <div className="py-6 px-12 text-sm text-slate-400 italic flex items-center gap-2">
                                                            <Plus className="h-3 w-3" />
                                                            No items in this section. Add one from the form.
                                                        </div>
                                                    ) : (
                                                        <div className="divide-y divide-slate-50">
                                                            {sectionItems.map((item) => (
                                                                <div key={item.id} className="flex items-center justify-between py-2.5 pl-10 pr-4 hover:bg-slate-50/80 group/item transition-all">
                                                                    <div className="flex-1 min-w-0">
                                                                        <div className="flex items-center gap-2">
                                                                            <span className="text-sm font-medium text-slate-700 truncate">{item.name}</span>
                                                                            <span className="text-[10px] text-slate-400 font-mono">#{item.unitType}</span>
                                                                        </div>
                                                                        <div className="text-[11px] text-slate-500 mt-0.5 flex gap-3">
                                                                            <span>Customer: <b className="text-blue-600">₹{item.defaultUnitPrice}</b></span>
                                                                            <span>Vendor: <b className="text-orange-600">₹{item.defaultVendorPrice || 0}</b></span>
                                                                        </div>
                                                                    </div>
                                                                    <button
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleDeleteItem(item.id);
                                                                        }}
                                                                        className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-md opacity-0 group-item-hover:opacity-100 transition-all"
                                                                    >
                                                                        <Trash2 className="h-3.5 w-3.5" />
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Forms Column - 1/3 width */}
            <div className="space-y-6">
                {/* Add Section Form */}
                <Card className="shadow-sm border-slate-200">
                    <CardHeader className="p-4 border-b">
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Add New Section</h3>
                    </CardHeader>
                    <CardContent className="p-4 space-y-3">
                        <Input
                            placeholder="Section Name (e.g. Master Bedroom)"
                            value={newSectionName}
                            onChange={(e) => setNewSectionName(e.target.value)}
                        />
                        <Button onClick={handleAddSection} className="w-full" disabled={!newSectionName}>
                            Create Section
                        </Button>
                    </CardContent>
                </Card>

                {/* Add Item Form */}
                <Card className="shadow-sm border-slate-200">
                    <CardHeader className="p-4 border-b">
                        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Add New Item</h3>
                    </CardHeader>
                    <CardContent className="p-4 space-y-4">
                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Parent Section</label>
                            <select
                                className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                                value={newItem.categoryId}
                                onChange={(e) => setNewItem({ ...newItem, categoryId: e.target.value })}
                            >
                                <option value="">Select Category/Section</option>
                                {sections.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Item Title</label>
                            <Input
                                placeholder="Enter item name..."
                                value={newItem.name}
                                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Customer ₹</label>
                                <Input
                                    type="number"
                                    value={newItem.defaultUnitPrice}
                                    onChange={(e) => setNewItem({ ...newItem, defaultUnitPrice: Number(e.target.value) })}
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Vendor ₹</label>
                                <Input
                                    type="number"
                                    value={newItem.defaultVendorPrice}
                                    onChange={(e) => setNewItem({ ...newItem, defaultVendorPrice: Number(e.target.value) })}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Unit Type</label>
                            <select
                                className="w-full h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                                value={newItem.unitType}
                                onChange={(e) => setNewItem({ ...newItem, unitType: e.target.value })}
                            >
                                <option value="SqFt">Sq. Ft.</option>
                                <option value="Rft">Running Ft.</option>
                                <option value="Nos">Nos</option>
                                <option value="LumpSum">Lump Sum</option>
                            </select>
                        </div>

                        <Button onClick={handleAddItem} className="w-full gap-2" disabled={!newItem.name || !newItem.categoryId}>
                            <Plus className="h-4 w-4" />
                            Add Item
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
