'use client';

import { useState } from 'react';
import { Input, Card, CardHeader, CardContent } from '@/components/ui/core';
import { Button } from '@/components/ui/button';
import { MasterAppSection, MasterAppItem } from '@/lib/types';
import { createMasterSection, createMasterItem, deleteMasterItem } from '@/lib/actions/catalog-actions';
import { Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function CatalogEditor({ initialSections, initialItems }: { initialSections: MasterAppSection[], initialItems: MasterAppItem[] }) {
    const router = useRouter();
    const [sections, setSections] = useState(initialSections);
    const [items, setItems] = useState(initialItems);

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

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            {/* Sections Column */}
            <div className="space-y-4">
                <Card>
                    <CardHeader>
                        <h3 className="text-lg font-medium">Sections (Rooms/Areas)</h3>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            {sections.map(s => (
                                <div key={s.id} className="p-3 bg-gray-50 rounded flex justify-between items-center border">
                                    <span className="font-medium">{s.name}</span>
                                    {/* Action to delete section could be here */}
                                </div>
                            ))}
                        </div>
                        <div className="flex gap-2 pt-2">
                            <Input
                                placeholder="New Section Name (e.g. Master Bedroom)"
                                value={newSectionName}
                                onChange={(e) => setNewSectionName(e.target.value)}
                            />
                            <Button onClick={handleAddSection} disabled={!newSectionName}>Add</Button>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Items Column */}
            <div className="space-y-4">
                <Card>
                    <CardHeader>
                        <h3 className="text-lg font-medium">Catalog Items</h3>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2 max-h-[500px] overflow-y-auto">
                            {items.map(item => {
                                const sectionName = sections.find(s => s.id === item.categoryId)?.name || 'Unknown';
                                return (
                                    <div key={item.id} className="p-3 bg-white rounded border flex justify-between items-start hover:shadow-sm transition-shadow">
                                        <div>
                                            <div className="font-medium text-gray-900">{item.name}</div>
                                            <div className="text-xs text-gray-500 mt-0.5">
                                                {sectionName} • {item.unitType} • CP: ₹{item.defaultUnitPrice} • VP: ₹{item.defaultVendorPrice || 0}
                                            </div>
                                        </div>
                                        <button onClick={() => handleDeleteItem(item.id)} className="text-gray-400 hover:text-red-600">
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="space-y-3 pt-4 border-t">
                            <h4 className="text-sm font-medium text-gray-700">Add New Item</h4>

                            <select
                                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={newItem.categoryId}
                                onChange={(e) => setNewItem({ ...newItem, categoryId: e.target.value })}
                            >
                                <option value="">Select Category/Section</option>
                                {sections.map(s => (
                                    <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                            </select>

                            <Input
                                placeholder="Item Name"
                                value={newItem.name}
                                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                            />

                            <div className="grid grid-cols-2 gap-2">
                                <Input
                                    placeholder="Unit Price (Customer)"
                                    type="number"
                                    value={newItem.defaultUnitPrice}
                                    onChange={(e) => setNewItem({ ...newItem, defaultUnitPrice: Number(e.target.value) })}
                                />
                                <Input
                                    placeholder="Vendor Price"
                                    type="number"
                                    value={newItem.defaultVendorPrice}
                                    onChange={(e) => setNewItem({ ...newItem, defaultVendorPrice: Number(e.target.value) })}
                                />
                            </div>
                            <select
                                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={newItem.unitType}
                                onChange={(e) => setNewItem({ ...newItem, unitType: e.target.value })}
                            >
                                <option value="SqFt">Sq. Ft.</option>
                                <option value="Rft">Running Ft.</option>
                                <option value="Nos">Nos</option>
                                <option value="LumpSum">Lump Sum</option>
                            </select>

                            <Button onClick={handleAddItem} className="w-full" disabled={!newItem.name || !newItem.categoryId}>
                                Add Item to Catalog
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
