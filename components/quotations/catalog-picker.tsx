'use client';

import { useState } from 'react';
import { Search, X, Package, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/core';

interface CatalogItem {
    id: string;
    name: string;
    description?: string;
    [key: string]: any;
}

interface CatalogPickerProps {
    title: string;
    triggerLabel?: string;
    items: CatalogItem[];
    onSelect: (item: CatalogItem) => void;
    type: 'section' | 'item';
}

export function CatalogPicker({ title, triggerLabel, items, onSelect, type }: CatalogPickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [search, setSearch] = useState('');

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(search.toLowerCase()))
    );

    const handleSelect = (item: CatalogItem) => {
        onSelect(item);
        setIsOpen(false);
        setSearch('');
    };

    if (!isOpen) {
        return (
            <Button variant="outline" size="sm" onClick={() => setIsOpen(true)} className="py-2">
                {type === 'section' ? <Layers className="h-4 w-4" /> : <Package className="h-4 w-4" />}
                {triggerLabel || 'Pick from Catalog'}
            </Button>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 transition-opacity"
                onClick={() => setIsOpen(false)}
            />

            {/* Modal */}
            <div className="relative w-full max-w-lg transform overflow-hidden rounded-xl bg-white text-left shadow-xl transition-all flex flex-col max-h-[80vh]">
                <div className="border-b px-4 py-3 flex items-center justify-between">
                    <h3 className="text-lg font-semibold leading-6 text-gray-900">{title}</h3>
                    <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-500">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="p-4 border-b bg-gray-50">
                    <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="Search catalog..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 bg-white"
                            autoFocus
                        />
                    </div>
                </div>

                <div className="overflow-y-auto p-2 space-y-1">
                    {filteredItems.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">No items found matching "{search}"</div>
                    ) : (
                        filteredItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => handleSelect(item)}
                                className="w-full text-left px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors group flex justify-between items-start"
                            >
                                <div>
                                    <div className="font-medium text-gray-900 group-hover:text-blue-600">{item.name}</div>
                                    {item.description && <div className="text-sm text-gray-500 line-clamp-1">{item.description}</div>}
                                </div>
                                {type === 'item' && item.defaultUnitPrice > 0 && (
                                    <div className="text-sm font-medium text-gray-700">₹{item.defaultUnitPrice.toLocaleString()}</div>
                                )}
                            </button>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
