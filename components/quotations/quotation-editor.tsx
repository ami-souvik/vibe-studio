'use client';

import { useState } from 'react';
import { Input, Card, CardHeader, CardContent } from '@/components/ui/core';
import { Button } from '@/components/ui/button';
import { createQuotationList } from '@/lib/actions/quotation-actions';
import { QuoteType, QuoteItem, QuoteSection } from '@/lib/types';
import { useRouter } from 'next/navigation';

export function QuotationEditor({ projectId }: { projectId: string }) {
    const router = useRouter();
    // Simplified local state for the old editor, adapting to new structure
    const [items, setItems] = useState<QuoteItem[]>([{ id: '1', name: '', description: '', quantity: 1, unitPrice: 0, total: 0 }]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [activeType, setActiveType] = useState<QuoteType>('CUSTOMER');

    function calculateTotal(currentItems: QuoteItem[]) {
        return currentItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
    }

    function addItem() {
        setItems([...items, { id: crypto.randomUUID(), name: '', description: '', quantity: 1, unitPrice: 0, total: 0 }]);
    }

    function updateItem(index: number, field: keyof QuoteItem, value: string | number) {
        const newItems = [...items];
        // @ts-ignore
        const item = { ...newItems[index], [field]: value };
        item.total = item.quantity * item.unitPrice;
        newItems[index] = item;
        setItems(newItems);
    }

    async function handleSubmit() {
        setLoading(true);
        setError(null);

        // Adapt flat items to a single default section for backward compatibility/simplicity
        const defaultSection: QuoteSection = {
            id: crypto.randomUUID(),
            name: 'General',
            items: items,
            sectionTotal: calculateTotal(items)
        };

        const result = await createQuotationList({
            projectId,
            type: activeType,
            version: 1,
            sections: [defaultSection]
        });

        setLoading(false);
        if (result?.success) {
            setItems([{ id: crypto.randomUUID(), name: '', description: '', quantity: 1, unitPrice: 0, total: 0 }]);
            router.refresh();
        } else {
            setError("Failed to save quotation.");
        }
    }

    return (
        <Card className="border shadow-none">
            <CardHeader className="py-4 border-b flex flex-row justify-between items-center bg-gray-50/50">
                <div className="text-sm font-semibold text-gray-700">New Quotation</div>
                <div className="flex space-x-2">
                    <button
                        onClick={() => setActiveType('CUSTOMER')}
                        className={`text-xs px-3 py-1 rounded-md transition-colors ${activeType === 'CUSTOMER' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                    >
                        Customer
                    </button>
                    <button
                        onClick={() => setActiveType('VENDOR')}
                        className={`text-xs px-3 py-1 rounded-md transition-colors ${activeType === 'VENDOR' ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                    >
                        Vendor
                    </button>
                </div>
            </CardHeader>
            <CardContent className="p-4 space-y-4">
                {items.map((item, index) => (
                    <div key={item.id} className="grid grid-cols-12 gap-2 items-start">
                        <div className="col-span-6">
                            <Input
                                placeholder="Item Name"
                                value={item.name}
                                onChange={(e) => updateItem(index, 'name', e.target.value)}
                                className="h-8 text-sm"
                            />
                        </div>
                        <div className="col-span-2">
                            <Input
                                type="number"
                                min="1"
                                placeholder="Qty"
                                value={item.quantity}
                                onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                                className="h-8 text-sm text-right"
                            />
                        </div>
                        <div className="col-span-3">
                            <Input
                                type="number"
                                min="0"
                                placeholder="Price"
                                value={item.unitPrice}
                                onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                                className="h-8 text-sm text-right"
                            />
                        </div>
                        <div className="col-span-1 text-right text-xs font-mono py-2 text-gray-500">
                            ₹{item.total.toLocaleString()}
                        </div>
                    </div>
                ))}

                <div className="flex justify-between items-center pt-4 border-t border-dashed">
                    <Button variant="outline" onClick={addItem} className="text-xs h-8">
                        + Add Item
                    </Button>
                    <div className="text-right">
                        <div className="text-xs text-gray-500 uppercase font-semibold tracking-wider">Total</div>
                        <div className="text-lg font-bold text-gray-900">₹{calculateTotal(items).toLocaleString()}</div>
                    </div>
                </div>

                {error && <p className="text-xs text-red-500 text-right">{error}</p>}

                <div className="flex justify-end pt-2">
                    <Button
                        disabled={loading}
                        onClick={handleSubmit}
                        className={`${activeType === 'CUSTOMER' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-orange-600 hover:bg-orange-700'} text-white text-sm h-9`}
                    >
                        {loading ? 'Saving...' : `Save ${activeType === 'CUSTOMER' ? 'Customer' : 'Vendor'} Quote`}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

