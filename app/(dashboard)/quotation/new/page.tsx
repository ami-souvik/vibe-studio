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
import { INITIAL_PRICE_LIST, PriceListItem, MaterialType } from "@/lib/prices";
import { PRODUCT_CATALOG } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import crypto from "crypto";
import { PageHeader } from "@/components/dashboard/page-header";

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
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [priceList, setPriceList] = useState<PriceListItem[]>(INITIAL_PRICE_LIST);
    const [presets, setPresets] = useState<CatalogItem[]>([]);
    const [catalogTab, setCatalogTab] = useState<'master' | 'presets'>('master');

    useEffect(() => {
        const loadBaseData = async () => {
            try {
                const [projRes, pricesRes, presetsRes] = await Promise.all([
                    fetch('/api/projects').then(res => res.json()),
                    fetch('/api/prices').then(res => res.json()),
                    fetch('/api/presets').then(res => res.json())
                ]);
                setProjects(projRes);
                setPriceList(pricesRes);
                setPresets(presetsRes);
                setIsLoadingData(false);
            } catch (e) {
                console.error("Error loading builder data:", e);
                setIsLoadingData(false);
            }
        };

        loadBaseData();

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

    const addItem = (item: CatalogItem | PriceListItem) => {
        const isMaster = 'rates' in item;
        const newItem: QuotationLineItem = {
            id: Math.random().toString(36).substr(2, 9),
            roomName: activeRoom,
            item: item.item,
            size: "",
            material: isMaster ? 'MR' : undefined,
            details: isMaster ? "" : (item as CatalogItem).details,
            quantity: 1,
            amount: isMaster ? (item.rates.MR || item.rates.FIXED || 0) : ((item as CatalogItem).defaultUnitPrice || 0)
        };
        setLineItems([...lineItems, newItem]);
    };

    const updateItem = (id: string, updates: Partial<QuotationLineItem>) => {
        const newItems = lineItems.map(item => {
            if (item.id !== id) return item;
            const updated = { ...item, ...updates };

            // Auto-update amount if material or item changes for master items
            if (updates.material || (updates.item && priceList.find(p => p.item === updates.item))) {
                const masterItem = priceList.find(p => p.item === updated.item);
                if (masterItem) {
                    const material = (updated.material || 'MR') as MaterialType;
                    const newRate = masterItem.rates[material as keyof typeof masterItem.rates] || masterItem.rates.FIXED || 0;
                    updated.amount = newRate;
                }
            }
            return updated;
        });
        setLineItems(newItems);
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

    const headerActions = (
        <div className="flex gap-3">
            <Button variant="outline" className="rounded-none border-2 border-slate-900 font-bold uppercase px-6" onClick={() => router.back()}>
                Cancel
            </Button>
            <Button className="rounded-none bg-slate-900 text-white font-bold uppercase px-8 hover:bg-slate-800" onClick={saveQuotation} disabled={isSaving}>
                {isSaving ? "Finalizing..." : "Save Quote"}
            </Button>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-32 font-sans">
            <PageHeader
                title="Quotation Builder"
                description="Engineered estimation for client deliverables."
                actions={headerActions}
            >
                <div className="flex items-center gap-6 text-sm text-slate-500 border-t border-slate-100 pt-4 mt-4">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span className="font-medium">{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 uppercase text-[10px] tracking-widest leading-none">Assign to:</span>
                        <Select
                            value={selectedProjectId}
                            onChange={(e) => {
                                setSelectedProjectId(e.target.value);
                                fetch(`/api/projects/${e.target.value}`).then(r => r.json()).then(d => setProject(d));
                            }}
                            className="h-8 py-0 px-2 rounded-none border-slate-200 w-64 bg-white"
                        >
                            <option value="">Select Target Project...</option>
                            {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </Select>
                    </div>
                </div>
            </PageHeader>


            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Left Sidebar: Product Catalog - Pick from List */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="rounded-none border-2 border-slate-200 shadow-none">
                        <CardHeader className="bg-slate-50 border-b-2 border-slate-200 p-0">
                            <div className="flex border-b">
                                <button
                                    onClick={() => setCatalogTab('master')}
                                    className={cn(
                                        "flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors",
                                        catalogTab === 'master' ? "bg-white border-b-2 border-slate-900" : "bg-slate-50 text-slate-400 hover:text-slate-600"
                                    )}
                                >
                                    Master Items
                                </button>
                                <button
                                    onClick={() => setCatalogTab('presets')}
                                    className={cn(
                                        "flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors",
                                        catalogTab === 'presets' ? "bg-white border-b-2 border-slate-900" : "bg-slate-50 text-slate-400 hover:text-slate-600"
                                    )}
                                >
                                    Presets
                                </button>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            {catalogTab === 'master' ? (
                                <div className="max-h-[600px] overflow-y-auto divide-y">
                                    {priceList.map(item => (
                                        <div key={item.id} className="p-4 hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => addItem(item)}>
                                            <div className="flex justify-between items-start">
                                                <div>
                                                    <p className="text-sm font-bold text-slate-800">{item.item}</p>
                                                    <p className="text-[9px] text-slate-400 font-medium uppercase tracking-tighter mt-0.5">
                                                        {item.type.replace('_', ' ')} • {item.rates.FIXED ? `Rs. ${item.rates.FIXED}` : `From Rs. ${item.rates.MDF}`}
                                                    </p>
                                                </div>
                                                <Button size="icon" variant="ghost" className="h-6 w-6 rounded-none text-slate-300 group-hover:text-primary transition-all">
                                                    <Plus className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <>
                                    <div className="p-4 bg-white border-b">
                                        <Select value={activeRoom} onChange={(e) => setActiveRoom(e.target.value)} className="rounded-none border-slate-200 h-8 text-xs">
                                            <option value="KITCHEN">Kitchen</option>
                                            <option value="BEDROOM">Two Bedrooms</option>
                                            <option value="LIVING & DINING">Living & Dining</option>
                                            <option value="OTHER">Others</option>
                                        </Select>
                                    </div>
                                    <div className="max-h-[600px] overflow-y-auto divide-y">
                                        {presets.filter(ci => ci.category === activeRoom).map(product => (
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
                                            </div>
                                        ))}
                                        {presets.filter(ci => ci.category === activeRoom).length === 0 && (
                                            <p className="p-10 text-center text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">No presets in this category</p>
                                        )}
                                    </div>
                                </>
                            )}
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
                                            <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-600">Material</th>
                                            <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-600">Size / Details</th>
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
                                                    {item.material ? (
                                                        <Select
                                                            value={item.material}
                                                            onChange={(e) => updateItem(item.id, { material: e.target.value })}
                                                            className="h-7 py-0 px-1 border-slate-200 text-[10px] font-bold uppercase"
                                                        >
                                                            <option value="MDF">MDF</option>
                                                            <option value="MR">MR</option>
                                                            <option value="BWR">BWR</option>
                                                            <option value="BWP_ROYAL">BWP Royal</option>
                                                            <option value="BWP_CENTURY">BWP Century</option>
                                                        </Select>
                                                    ) : (
                                                        <span className="text-[10px] text-slate-300 uppercase italic">Custom</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col gap-1">
                                                        <Input
                                                            value={item.size}
                                                            placeholder="Size (e.g. 6'x3')"
                                                            onChange={(e) => updateItem(item.id, { size: e.target.value })}
                                                            className="h-6 border-none p-0 focus-visible:ring-0 text-xs font-mono bg-transparent"
                                                        />
                                                        <Input
                                                            value={item.details}
                                                            placeholder="Additional details..."
                                                            onChange={(e) => updateItem(item.id, { details: e.target.value })}
                                                            className="h-6 border-none p-0 focus-visible:ring-0 text-[10px] italic bg-transparent"
                                                        />
                                                    </div>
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

