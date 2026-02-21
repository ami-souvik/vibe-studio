'use client';

import { useState, useRef, useMemo, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Input, Card, CardHeader, CardContent } from '@/components/ui/core';
import { Button } from '@/components/ui/button';
import { MasterAppSection, MasterAppItem } from '@/lib/types';
import {
    createMasterSection,
    createMasterItem,
    deleteMasterItem,
    deleteMasterSection,
    updateMasterSection,
    updateMasterItem
} from '@/lib/actions/catalog-actions';
import {
    ChevronDown,
    ChevronRight,
    Plus,
    Trash2,
    Edit2,
    Search,
    X,
    Check
} from 'lucide-react';
import { useRouter } from 'next/navigation';

export function CatalogEditor({ initialSections, initialItems }: { initialSections: MasterAppSection[], initialItems: MasterAppItem[] }) {
    const router = useRouter();
    const [sections, setSections] = useState(initialSections);
    const [items, setItems] = useState(initialItems);
    const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(initialSections.map(s => s.id)));

    // Refs
    const itemNameRef = useRef<HTMLInputElement>(null);

    // Form States
    const [newItem, setNewItem] = useState({ name: '', description: '', unitType: 'SqFt', defaultUnitPrice: 0, defaultVendorPrice: 0, categoryId: '' });
    const [sectionSearch, setSectionSearch] = useState('');
    const [isPickerOpen, setIsPickerOpen] = useState(false);
    const [isAddingSection, setIsAddingSection] = useState(false);

    // Editing States
    const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
    const [editSectionName, setEditSectionName] = useState('');
    const [editingItemId, setEditingItemId] = useState<string | null>(null);
    const [editItemData, setEditItemData] = useState<Partial<MasterAppItem>>({});

    // Sync state with props when they change (due to router.refresh)
    useEffect(() => {
        setSections(initialSections);
        setItems(initialItems);
    }, [initialSections, initialItems]);

    // Filtered Sections for Picker
    const filteredSections = useMemo(() => {
        if (!sectionSearch) return sections;
        return sections.filter(s => s.name.toLowerCase().includes(sectionSearch.toLowerCase()));
    }, [sections, sectionSearch]);

    const selectedSection = useMemo(() =>
        sections.find(s => s.id === newItem.categoryId),
        [sections, newItem.categoryId]);

    async function handleQuickAddSection() {
        if (!sectionSearch) return;
        setIsAddingSection(true);
        const res = await createMasterSection(sectionSearch);
        if (res.success && res.id) {
            setNewItem({ ...newItem, categoryId: res.id });
            setIsPickerOpen(false);
            setSectionSearch('');
            router.refresh();
        }
        setIsAddingSection(false);
    }

    async function handleAddItem() {
        if (!newItem.name || !newItem.categoryId) return;
        await createMasterItem(newItem);
        setNewItem({ ...newItem, name: '', description: '', defaultUnitPrice: 0, defaultVendorPrice: 0 });
        setSectionSearch('');
        router.refresh();
    }

    async function handleDeleteItem(id: string) {
        if (confirm('Delete this item from catalog?')) {
            await deleteMasterItem(id);
            router.refresh();
        }
    }

    async function handleDeleteSection(id: string) {
        const hasItems = items.some(i => i.categoryId === id);
        if (hasItems) {
            if (!confirm('This section has items. Deleting it will leave items without a category. Continue?')) return;
        } else {
            if (!confirm('Delete this section?')) return;
        }
        await deleteMasterSection(id);
        router.refresh();
    }

    async function handleUpdateSection() {
        if (!editingSectionId || !editSectionName) return;
        await updateMasterSection(editingSectionId, editSectionName);
        setEditingSectionId(null);
        router.refresh();
    }

    async function handleUpdateItem() {
        if (!editingItemId) return;
        await updateMasterItem(editingItemId, editItemData);
        setEditingItemId(null);
        router.refresh();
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

    const handleAddFromSection = (sectionId: string) => {
        setNewItem({ ...newItem, categoryId: sectionId });
        setSectionSearch('');
        // Expand if collapsed
        const next = new Set(expandedSections);
        next.add(sectionId);
        setExpandedSections(next);

        // Scroll to form and focus
        setTimeout(() => {
            itemNameRef.current?.focus();
            itemNameRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 100);
    };

    return (
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-2">

            {/* Catalog List - 2/3 width */}
            <div className="xl:col-span-3">
                <div className="flex items-center justify-between border-b">
                    <h3 className="text-lg uppercase font-bold text-slate-900">Master Catalog</h3>
                    <div className="text-xs text-slate-500 font-normal">
                        {sections.length} Sections • {items.length} Items
                    </div>
                </div>
                <div className="divide-y divide-slate-100">
                    {sections.length === 0 ? (
                        <div className="p-12 text-center text-slate-500 italic">
                            No sections added yet. Start by adding a section from the right.
                        </div>
                    ) : (
                        sections.map(s => {
                            const isExpanded = expandedSections.has(s.id);
                            const sectionItems = items.filter(item => item.categoryId === s.id);
                            const isEditing = editingSectionId === s.id;

                            return (
                                <div key={s.id} className="group">
                                    {/* Section Header */}
                                    <div
                                        className={cn(
                                            "flex items-center justify-between px-3 cursor-pointer hover:bg-slate-50 transition-colors",
                                            isExpanded && "bg-white"
                                        )}
                                        onClick={() => toggleSection(s.id)}
                                    >
                                        <div className="flex items-center gap-3 flex-1">
                                            {isExpanded ? (
                                                <ChevronDown className="h-4 w-4 text-slate-400" />
                                            ) : (
                                                <ChevronRight className="h-4 w-4 text-slate-400" />
                                            )}

                                            {isEditing ? (
                                                <div className="flex items-center gap-2 flex-1" onClick={e => e.stopPropagation()}>
                                                    <Input
                                                        value={editSectionName}
                                                        onChange={e => setEditSectionName(e.target.value)}
                                                        className="h-8 max-w-[300px]"
                                                        autoFocus
                                                    />
                                                    <Button size="icon" variant="ghost" className="h-7 w-7 text-green-600" onClick={handleUpdateSection}>
                                                        <Check className="h-4 w-4" />
                                                    </Button>
                                                    <Button size="icon" variant="ghost" className="h-7 w-7 text-slate-400" onClick={() => setEditingSectionId(null)}>
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            ) : (
                                                <span className="font-semibold text-slate-800">{s.name}</span>
                                            )}

                                            {!isEditing && (
                                                <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-full font-bold">
                                                    {sectionItems.length}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-1 sm:opacity-50 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-primary hover:bg-primary/5"
                                                onClick={() => handleAddFromSection(s.id)}
                                                title="Add Item to this Section"
                                            >
                                                <Plus className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-slate-400 hover:text-slate-600"
                                                onClick={() => {
                                                    setEditingSectionId(s.id);
                                                    setEditSectionName(s.name);
                                                }}
                                            >
                                                <Edit2 className="h-3.5 w-3.5" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 text-slate-300 hover:text-red-500 hover:bg-red-50"
                                                onClick={() => handleDeleteSection(s.id)}
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        </div>
                                    </div>

                                    {/* Nested Items */}
                                    {isExpanded && (
                                        <div className="bg-white border-t border-slate-50">
                                            {sectionItems.length === 0 ? (
                                                <div className="py-6 px-12 text-sm text-slate-400 italic flex items-center gap-2">
                                                    No items in this section. Add one from the form or click + above.
                                                </div>
                                            ) : (
                                                <div className="divide-y divide-slate-50">
                                                    <div className='py-2 pl-10 pr-[70px] text-sm grid grid-cols-4'>
                                                        <span>Name</span>
                                                        <span >Unit Type</span>
                                                        <span>Vendor Price</span>
                                                        <span>Unit Price</span>
                                                    </div>
                                                    {sectionItems.map((item) => {
                                                        const isEditingItem = editingItemId === item.id;
                                                        return (
                                                            <div key={item.id} className="flex items-center justify-between py-2 pl-10 pr-4 hover:bg-slate-50/80 group/item transition-all">
                                                                <div className="flex-1 min-w-0">
                                                                    {isEditingItem ? (
                                                                        <div className="space-y-2 p-1 pr-4">
                                                                            <Input
                                                                                value={editItemData.name}
                                                                                onChange={e => setEditItemData({ ...editItemData, name: e.target.value })}
                                                                                className="h-8"
                                                                                placeholder="Item Name"
                                                                            />
                                                                            <div className="flex gap-2">
                                                                                <Input
                                                                                    type="number"
                                                                                    value={editItemData.defaultUnitPrice}
                                                                                    onChange={e => setEditItemData({ ...editItemData, defaultUnitPrice: Number(e.target.value) })}
                                                                                    className="h-8 text-xs"
                                                                                    placeholder="Customer Price"
                                                                                />
                                                                                <Input
                                                                                    type="number"
                                                                                    value={editItemData.defaultVendorPrice}
                                                                                    onChange={e => setEditItemData({ ...editItemData, defaultVendorPrice: Number(e.target.value) })}
                                                                                    className="h-8 text-xs"
                                                                                    placeholder="Vendor Price"
                                                                                />
                                                                                <select
                                                                                    className="h-8 rounded-md border border-slate-200 text-[11px] px-2 outline-none"
                                                                                    value={editItemData.unitType}
                                                                                    onChange={e => setEditItemData({ ...editItemData, unitType: e.target.value })}
                                                                                >
                                                                                    <option value="SqFt">Sq. Ft.</option>
                                                                                    <option value="SqM">Sq. M.</option>
                                                                                    <option value="Rft">Running Ft.</option>
                                                                                    <option value="Nos">Nos</option>
                                                                                    <option value="LumpSum">Lump Sum</option>
                                                                                </select>
                                                                            </div>
                                                                            <div className="flex justify-end gap-2 mt-1">
                                                                                <Button size="sm" variant="ghost" className="h-6 text-[12px]" onClick={() => setEditingItemId(null)}>Cancel</Button>
                                                                                <Button size="sm" className="h-6 text-[12px]" onClick={handleUpdateItem}>Save</Button>
                                                                            </div>
                                                                        </div>
                                                                    ) : (
                                                                        <div className='text-sm grid grid-cols-4'>
                                                                            <span>{item.name}</span>
                                                                            <span>#{item.unitType}</span>
                                                                            <span>₹{item.defaultVendorPrice || 0}</span>
                                                                            <span>₹{item.defaultUnitPrice}</span>
                                                                        </div>
                                                                    )}
                                                                </div>

                                                                {!isEditingItem && (
                                                                    <div className="flex items-center gap-0.5 sm:opacity-50 group-item-hover:opacity-100 transition-all">
                                                                        <button
                                                                            onClick={() => {
                                                                                setEditingItemId(item.id);
                                                                                setEditItemData(item);
                                                                            }}
                                                                            className="p-1.5 text-slate-300 hover:text-slate-600 hover:bg-slate-100 rounded-md"
                                                                        >
                                                                            <Edit2 className="h-3.5 w-3.5" />
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleDeleteItem(item.id)}
                                                                            className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-md"
                                                                        >
                                                                            <Trash2 className="h-3.5 w-3.5" />
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Forms Column */}
            <div className="space-y-2">
                {/* Add Item Form */}
                <h3 className="text-lg font-bold text-slate-800 uppercase border-b flex items-center gap-2">
                    Add Item to Catalog
                </h3>
                <div className="space-y-2">
                    <div className="space-y-1 relative">
                        <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Parent Section</label>

                        {/* Searchable Picklist */}
                        <div className="relative">
                            <div
                                className={cn(
                                    "flex h-10 w-full items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-sm cursor-pointer",
                                    !newItem.categoryId && "text-slate-400"
                                )}
                                onClick={() => setIsPickerOpen(!isPickerOpen)}
                            >
                                {selectedSection ? selectedSection.name : "Select Section..."}
                                <ChevronDown className="h-4 w-4 text-slate-400" />
                            </div>

                            {isPickerOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setIsPickerOpen(false)} />
                                    <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-slate-200 rounded-md shadow-lg overflow-hidden animate-in fade-in zoom-in-95 duration-100">
                                        <div className="p-2 border-b bg-slate-50/50 flex items-center gap-2">
                                            <Search className="h-3.5 w-3.5 text-slate-400" />
                                            <input
                                                className="bg-transparent text-sm w-full outline-none border-none p-0 focus:ring-0"
                                                placeholder="Search sections..."
                                                value={sectionSearch}
                                                onChange={e => setSectionSearch(e.target.value)}
                                                autoFocus
                                            />
                                            {sectionSearch && <X className="h-3.5 w-3.5 text-slate-400 cursor-pointer" onClick={() => setSectionSearch('')} />}
                                        </div>
                                        <div className="max-h-[200px] overflow-y-auto p-1">
                                            {filteredSections.length > 0 ? (
                                                filteredSections.map(s => (
                                                    <div
                                                        key={s.id}
                                                        className={cn(
                                                            "px-3 py-2 text-sm rounded cursor-pointer hover:bg-primary/5 transition-colors",
                                                            newItem.categoryId === s.id ? "bg-primary/10 text-primary font-medium" : "text-slate-600"
                                                        )}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setNewItem({ ...newItem, categoryId: s.id });
                                                            setIsPickerOpen(false);
                                                        }}
                                                    >
                                                        {s.name}
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="p-2 space-y-2">
                                                    <div className="text-center py-2 text-xs text-slate-400 italic">No sections found</div>
                                                    {sectionSearch && (
                                                        <Button
                                                            size="sm"
                                                            variant="outline"
                                                            className="w-full gap-2 text-primary border-primary/20 hover:bg-primary/5 hover:border-primary/50 h-9"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleQuickAddSection();
                                                            }}
                                                            disabled={isAddingSection}
                                                        >
                                                            <Plus className="h-3.5 w-3.5" />
                                                            Add "{sectionSearch}" as Section
                                                        </Button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="space-y-1">
                        <label className="text-[11px] font-bold text-slate-500 uppercase ml-1">Item Title</label>
                        <Input
                            ref={itemNameRef}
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
                            <option value="SqM">Sq. M.</option>
                            <option value="Rft">Running Ft.</option>
                            <option value="Nos">Nos</option>
                            <option value="LumpSum">Lump Sum</option>
                        </select>
                    </div>

                    <Button onClick={handleAddItem} className="w-full gap-2" disabled={!newItem.name || !newItem.categoryId}>
                        <Plus className="h-4 w-4" />
                        Add to Catalog
                    </Button>
                </div>
            </div>
        </div>
    );
}
