"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Quotation, QuotationLineItem, Project, CatalogItem } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Input, Select, Textarea } from "@/components/ui/core";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
    Plus,
    Trash,
    Calculator,
    Save,
    FileText,
    ChevronDown,
    Search,
    Layers,
    ArrowLeft,
    CheckCircle2,
    Calendar,
    Printer
} from "lucide-react";
import { PRODUCT_CATALOG } from "@/lib/catalog";
import crypto from "crypto";

export default function NewQuotationPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const projectId = searchParams.get("projectId");
    const quotationId = searchParams.get("id");

    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState(projectId || "");
    const [project, setProject] = useState<Project | null>(null);
    const [lineItems, setLineItems] = useState<QuotationLineItem[]>([]);
    const [discount, setDiscount] = useState(0);
    const [validUntil, setValidUntil] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [activeRoom, setActiveRoom] = useState("KITCHEN");

    useEffect(() => {
        fetch('/api/projects').then(res => res.json()).then(data => setProjects(data));

        if (quotationId) {
            fetch(`/api/quotation/${quotationId}`)
                .then(res => res.json())
                .then(data => {
                    setSelectedProjectId(data.projectId);
                    setLineItems(data.lineItems);
                    setDiscount(data.discount);
                    setValidUntil(data.validUntil);
                });
        }
    }, [quotationId]);

    useEffect(() => {
        if (selectedProjectId) {
            fetch(`/api/projects/${selectedProjectId}`)
                .then(res => res.json())
                .then(data => {
                    setProject(data);
                    // Set default validity to 30 days
                    const date = new Date();
                    date.setDate(date.getDate() + 30);
                    setValidUntil(date.toISOString().split('T')[0]);
                });
        }
    }, [selectedProjectId]);

    const rooms = Array.from(new Set(lineItems.map(item => item.roomName)));
    if (rooms.length === 0 && activeRoom) {
        // Just for UI consistency
    }

    const addItem = (catalogItem: CatalogItem) => {
        const newItem: QuotationLineItem = {
            id: Math.random().toString(36).substr(2, 9),
            roomName: activeRoom,
            item: catalogItem.item,
            size: "",
            details: catalogItem.details,
            quantity: 1,
            amount: catalogItem.defaultUnitPrice || 0
        };
        setLineItems([...lineItems, newItem]);
    };

    const updateItem = (id: string, updates: Partial<QuotationLineItem>) => {
        setLineItems(lineItems.map(item => item.id === id ? { ...item, ...updates } : item));
    };

    const removeItem = (id: string) => {
        setLineItems(lineItems.filter(item => item.id !== id));
    };

    const calculateRoomTotal = (roomName: string) => {
        return lineItems
            .filter(item => item.roomName === roomName)
            .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    };

    const subtotal = lineItems.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const finalPrice = Math.max(0, subtotal - discount);

    const saveQuotation = async () => {
        if (!selectedProjectId) return;
        setIsSaving(true);
        try {
            const url = quotationId ? `/api/quotation/${quotationId}` : "/api/quotation";
            const method = quotationId ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    projectId: selectedProjectId,
                    lineItems,
                    total: subtotal,
                    discount,
                    finalPrice,
                    validUntil,
                    status: "draft",
                    version: 1
                })
            });
            if (res.ok) {
                router.push(`/projects/${selectedProjectId}`);
            }
        } catch (e) {
            console.error(e);
        } finally {
            setIsSaving(false);
        }
    };

    const groupedItems = lineItems.reduce((acc, item) => {
        if (!acc[item.roomName]) acc[item.roomName] = [];
        acc[item.roomName].push(item);
        return acc;
    }, {} as Record<string, QuotationLineItem[]>);

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-32">
            {/* Header section - News Style */}
            <div className="border-b-4 border-slate-900 pb-6 flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Quotation Builder</h1>
                    <div className="flex gap-4 mt-2 text-sm text-slate-400 items-center">
                        <span className="flex items-center gap-1"><Calendar className="w-4 h-4" /> {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                        <span>•</span>
                        <div className="flex items-center gap-2">
                            <Label className="text-[10px] uppercase font-bold text-slate-400">Project:</Label>
                            <Select
                                value={selectedProjectId}
                                onChange={(e) => {
                                    setSelectedProjectId(e.target.value);
                                    fetch(`/api/projects/${e.target.value}`).then(r => r.json()).then(d => setProject(d));
                                }}
                                className="h-7 py-0 px-2 rounded-none border-slate-200 text-xs w-48 font-serif"
                            >
                                <option value="">Select Project...</option>
                                {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </Select>
                        </div>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" className="rounded-none border-2 border-slate-900 font-bold uppercase px-6" onClick={() => router.back()}>Cancel</Button>
                    <Button className="rounded-none bg-slate-900 text-white font-bold uppercase px-8 hover:bg-slate-800 flex gap-2" onClick={saveQuotation} disabled={isSaving}>
                        {isSaving ? "Saving..." : <><Save className="w-4 h-4" /> Save Quote</>}
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Left Sidebar: Product Catalog - Pick from List */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="rounded-none border-2 border-slate-200 shadow-none">
                        <CardHeader className="bg-slate-50 border-b-2 border-slate-200">
                            <CardTitle className="text-sm font-bold flex items-center gap-2">
                                <Search className="w-4 h-4" /> Product Catalog
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="p-4 bg-white border-b">
                                <Select value={activeRoom} onChange={(e) => setActiveRoom(e.target.value)} className="rounded-none border-slate-200">
                                    <option value="KITCHEN">Kitchen</option>
                                    <option value="BEDROOM">Two Bedrooms</option>
                                    <option value="LIVING & DINING">Living & Dining</option>
                                    <option value="OTHER">Others</option>
                                </Select>
                            </div>
                            <div className="max-h-[600px] overflow-y-auto divide-y">
                                {PRODUCT_CATALOG.filter(ci => ci.category === activeRoom).map(product => (
                                    <div key={product.id} className="p-4 hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => addItem(product)}>
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-sm font-bold text-slate-800">{product.item}</p>
                                                <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter mt-0.5">{product.details}</p>
                                            </div>
                                            <Button size="icon" variant="ghost" className="h-6 w-6 rounded-none text-slate-300 group-hover:text-primary transition-all">
                                                <Plus className="w-4 h-4" />
                                            </Button>
                                        </div>
                                        <div className="mt-2 text-xs font-mono font-bold text-slate-700">
                                            {product.isComplimentary ? "Complimentary" : `Rs. ${product.defaultUnitPrice?.toLocaleString()}`}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content: Quotation Editor */}
                <div className="lg:col-span-3 space-y-8">
                    {Object.keys(groupedItems).length === 0 && (
                        <div className="h-64 border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50">
                            <Calculator className="w-12 h-12 opacity-20 mb-4" />
                            <p className="font-serif italic text-lg">Select items from the catalog to build your quotation.</p>
                        </div>
                    )}

                    {Object.entries(groupedItems).map(([room, items]) => (
                        <div key={room} className="space-y-4">
                            <div className="bg-slate-900 text-white px-6 py-2 flex justify-between items-center">
                                <h3 className="text-sm font-bold uppercase tracking-[0.3em]">{room}</h3>
                                <span className="font-mono text-sm">Room Total: Rs. {calculateRoomTotal(room).toLocaleString()}</span>
                            </div>

                            <div className="border border-slate-900 overflow-hidden">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-slate-100 border-b border-slate-900">
                                            <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-600">Item</th>
                                            <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-600">Size (')</th>
                                            <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-600">Details</th>
                                            <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-600 text-center">Qty</th>
                                            <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-600 text-right">Amount</th>
                                            <th className="px-4 py-3 w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 bg-white">
                                        {items.map((item) => (
                                            <tr key={item.id} className="group hover:bg-slate-50/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <Input
                                                        value={item.item}
                                                        onChange={(e) => updateItem(item.id, { item: e.target.value })}
                                                        className="h-8 border-none p-0 focus-visible:ring-0 font-bold text-sm bg-transparent"
                                                    />
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Input
                                                        value={item.size}
                                                        placeholder="e.g. 6'x3'"
                                                        onChange={(e) => updateItem(item.id, { size: e.target.value })}
                                                        className="h-8 border-none p-0 focus-visible:ring-0 text-xs font-mono bg-transparent"
                                                    />
                                                </td>
                                                <td className="px-6 py-4">
                                                    <Input
                                                        value={item.details}
                                                        onChange={(e) => updateItem(item.id, { details: e.target.value })}
                                                        className="h-8 border-none p-0 focus-visible:ring-0 text-xs italic bg-transparent"
                                                    />
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <Input
                                                        type="number"
                                                        value={item.quantity}
                                                        onChange={(e) => updateItem(item.id, { quantity: parseInt(e.target.value) })}
                                                        className="h-8 w-12 border-none p-0 focus-visible:ring-0 text-center text-sm font-bold mx-auto bg-transparent"
                                                    />
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <span className="text-xs text-slate-400">Rs.</span>
                                                        <Input
                                                            type="number"
                                                            value={item.amount}
                                                            onChange={(e) => updateItem(item.id, { amount: parseFloat(e.target.value) })}
                                                            className="h-8 w-24 border-none p-0 focus-visible:ring-0 text-right text-sm font-bold bg-transparent"
                                                        />
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4">
                                                    <button onClick={() => removeItem(item.id)} className="text-slate-200 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                                                        <Trash className="w-4 h-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}

                    {/* Final Totals Section - Sample style */}
                    <div className="flex justify-end pt-8">
                        <div className="w-96 space-y-2">
                            <div className="flex justify-between items-center border-b border-slate-100 py-3">
                                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Total Estimation</span>
                                <span className="font-mono font-bold text-slate-900">Rs. {subtotal.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center border-b border-slate-100 py-3">
                                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Special Discount (-)</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs text-slate-300">Rs.</span>
                                    <Input
                                        type="number"
                                        value={discount}
                                        onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                                        className="h-8 w-24 text-right border-none p-0 focus-visible:ring-0 font-bold bg-transparent"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-between items-center py-6 bg-slate-900 px-6 mt-4">
                                <span className="text-sm font-bold uppercase tracking-widest text-slate-300">Final Quote Value</span>
                                <span className="text-xl font-mono font-black text-white">Rs. {finalPrice.toLocaleString()}</span>
                            </div>

                            <div className="pt-8 space-y-4">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Validity Period</Label>
                                    <Input
                                        type="date"
                                        value={validUntil}
                                        onChange={(e) => setValidUntil(e.target.value)}
                                        className="rounded-none border-slate-200 text-sm font-bold"
                                    />
                                </div>
                                <div className="p-4 bg-slate-50 border border-slate-200 flex items-start gap-3">
                                    <CheckCircle2 className="w-4 h-4 text-slate-400 mt-0.5" />
                                    <p className="text-[10px] text-slate-500 font-medium uppercase leading-relaxed">
                                        This quote remains valid until the date specified above. Final pricing may vary based on actual on-site measurements and material selections at execution.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
