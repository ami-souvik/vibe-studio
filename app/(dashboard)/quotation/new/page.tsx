"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { QuotationLineItem, Project } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, Input, Select } from "@/components/ui/core";
import { Label } from "@/components/ui/label";
import {
    Plus,
    Trash,
    Calculator,
    ChevronDown,
    Search,
    CheckCircle2,
    Calendar,
    Database
} from "lucide-react";
import { INITIAL_PRICE_LIST, PriceListItem, MaterialType } from "@/lib/prices";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";

export default function NewQuotationPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const projectId = searchParams.get("projectId");
    const quotationId = searchParams.get("id");

    const [projects, setProjects] = useState<Project[]>([]);
    const [selectedProjectId, setSelectedProjectId] = useState(projectId || "");
    const [projectSearch, setProjectSearch] = useState("");
    const [isProjectPickerOpen, setIsProjectPickerOpen] = useState(false);
    const [project, setProject] = useState<Project | null>(null);
    const [lineItems, setLineItems] = useState<QuotationLineItem[]>([]);
    const [discount, setDiscount] = useState(0);
    const [validUntil, setValidUntil] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [rooms, setRooms] = useState<string[]>(["LIVING ROOM", "KITCHEN"]);
    const [activeRoom, setActiveRoom] = useState("LIVING ROOM");
    const [isLoadingData, setIsLoadingData] = useState(true);
    const [priceList, setPriceList] = useState<PriceListItem[]>(INITIAL_PRICE_LIST);
    const [masterSearch, setMasterSearch] = useState("");

    useEffect(() => {
        const loadBaseData = async () => {
            try {
                const [projRes, pricesRes] = await Promise.all([
                    fetch('/api/projects').then(res => res.json()),
                    fetch('/api/prices').then(res => res.json())
                ]);
                setProjects(projRes);
                setPriceList(pricesRes);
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

                    // Extract unique rooms from line items
                    const existingRooms = Array.from(new Set(data.lineItems.map((li: any) => li.roomName))) as string[];
                    if (existingRooms.length > 0) {
                        setRooms(existingRooms);
                        setActiveRoom(existingRooms[0]);
                    }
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

    const addItem = (item: PriceListItem) => {
        const newItem: QuotationLineItem = {
            id: Math.random().toString(36).substr(2, 9),
            roomName: activeRoom,
            item: item.item,
            size: "",
            material: 'MR',
            details: "",
            quantity: 1,
            amount: item.rates.MR || item.rates.FIXED || 0
        };
        setLineItems([...lineItems, newItem]);
    };

    const addRoom = () => {
        const name = prompt("Enter Room Name (e.g. Master Bedroom, Balcony):");
        if (name && !rooms.includes(name.toUpperCase())) {
            const upName = name.toUpperCase();
            setRooms([...rooms, upName]);
            setActiveRoom(upName);
        }
    };

    const removeRoom = (roomName: string) => {
        if (!confirm(`Are you sure you want to remove ${roomName} and all its items?`)) return;
        setLineItems(lineItems.filter(li => li.roomName !== roomName));
        setRooms(rooms.filter(r => r !== roomName));
        if (activeRoom === roomName) setActiveRoom(rooms[0] || "");
    };

    const parseAreaFromSpecs = (specs: string): number => {
        if (!specs) return 1;
        const parts = specs.toLowerCase().split('x');
        if (parts.length !== 2) return 1;

        const parseDim = (dim: string): number => {
            const feetMatch = dim.match(/(\d+)\s*'/);
            const inchMatch = dim.match(/(\d+)\s*"/);
            const feet = feetMatch ? parseFloat(feetMatch[1]) : 0;
            const inches = inchMatch ? parseFloat(inchMatch[1]) : 0;
            return feet + (inches / 12);
        };

        const area = parseDim(parts[0]) * parseDim(parts[1]);
        return area > 0 ? area : 1;
    };

    const getItemComputedTotal = (item: QuotationLineItem) => {
        const area = parseAreaFromSpecs(item.details || "");
        return (item.amount || 0) * (item.quantity || 1) * area;
    };

    const updateItem = (id: string, updates: Partial<QuotationLineItem>) => {
        const newItems = lineItems.map(item => {
            if (item.id !== id) return item;
            const updated = { ...item, ...updates };

            // Auto-update rate (amount) if material or item changes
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
            .reduce((sum, item) => sum + getItemComputedTotal(item), 0);
    };

    const subtotal = lineItems.reduce((sum, item) => sum + getItemComputedTotal(item), 0);
    const finalPrice = Math.max(0, subtotal - discount);

    const saveQuotation = async () => {
        if (!selectedProjectId) {
            alert("Please select a target project first.");
            return;
        }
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

    const filteredProjects = projects.filter(p => p.name.toLowerCase().includes(projectSearch.toLowerCase()));
    const filteredMasterItems = priceList.filter(item => item.item.toLowerCase().includes(masterSearch.toLowerCase()));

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
                <div className="flex items-center gap-6 text-sm text-slate-500 border-t border-slate-100 pt-4 mt-4 relative">
                    <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span className="font-medium">{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-900 uppercase text-[10px] tracking-widest leading-none">Assign to:</span>
                        <div className="relative">
                            <div
                                className="h-9 px-4 flex items-center justify-between border-2 border-slate-900 bg-white cursor-pointer min-w-[280px]"
                                onClick={() => setIsProjectPickerOpen(!isProjectPickerOpen)}
                            >
                                <span className={cn("text-xs font-bold uppercase tracking-tight", !selectedProjectId && "text-slate-300")}>
                                    {projects.find(p => p.id === selectedProjectId)?.name || "Search & Select Project..."}
                                </span>
                                <ChevronDown className="w-4 h-4" />
                            </div>

                            {isProjectPickerOpen && (
                                <div className="absolute top-10 left-0 w-full bg-white border-2 border-slate-900 z-50 shadow-2xl">
                                    <div className="p-2 border-b">
                                        <Input
                                            placeholder="Type project name..."
                                            value={projectSearch}
                                            onChange={(e) => setProjectSearch(e.target.value)}
                                            className="h-8 rounded-none border-slate-200 text-xs"
                                            autoFocus
                                        />
                                    </div>
                                    <div className="max-h-64 overflow-y-auto">
                                        {filteredProjects.map(p => (
                                            <div
                                                key={p.id}
                                                className="px-4 py-2 hover:bg-slate-50 cursor-pointer border-b last:border-0"
                                                onClick={() => {
                                                    setSelectedProjectId(p.id);
                                                    setProjectSearch("");
                                                    setIsProjectPickerOpen(false);
                                                }}
                                            >
                                                <p className="text-xs font-bold uppercase">{p.name}</p>
                                                <p className="text-[10px] text-slate-400 font-mono italic">{p.id.slice(0, 8)}</p>
                                            </div>
                                        ))}
                                        {filteredProjects.length === 0 && (
                                            <p className="p-4 text-center text-[10px] text-slate-400 italic">No matches found</p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </PageHeader>


            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Left Sidebar: Product Catalog - Pick from List */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="rounded-none border-2 border-slate-900 shadow-none">
                        <CardHeader className="bg-slate-900 p-4">
                            <h3 className="text-white text-[10px] font-black uppercase tracking-[0.2em] flex items-center justify-between">
                                Master Items Catalog
                                <Database className="w-3 h-3 opacity-50" />
                            </h3>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="p-3 bg-white border-b-2 border-slate-100">
                                <div className="relative">
                                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                                    <Input
                                        placeholder="Search catalog..."
                                        value={masterSearch}
                                        onChange={(e) => setMasterSearch(e.target.value)}
                                        className="h-8 pl-8 rounded-none border-slate-200 text-xs focus-visible:ring-slate-900"
                                    />
                                </div>
                            </div>

                            <div className="max-h-[600px] overflow-y-auto divide-y divide-slate-50">
                                {filteredMasterItems.map(item => (
                                    <div key={item.id} className="p-4 hover:bg-slate-50 transition-colors group cursor-pointer" onClick={() => addItem(item)}>
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-sm font-bold text-slate-800">{item.item}</p>
                                                <p className="text-[9px] text-slate-400 font-medium uppercase tracking-tighter mt-0.5">
                                                    {item.type.replace('_', ' ')} • Rs. {item.rates.MR || item.rates.FIXED || 0}
                                                </p>
                                            </div>
                                            <Button size="icon" variant="ghost" className="h-6 w-6 rounded-none text-slate-300 group-hover:text-primary transition-all">
                                                <Plus className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                                {filteredMasterItems.length === 0 && (
                                    <p className="p-10 text-center text-[10px] text-slate-400 uppercase font-bold tracking-widest italic">No matching items</p>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Rooms Selector */}
                    <Card className="rounded-none border-2 border-slate-200 shadow-none overflow-hidden">
                        <CardHeader className="bg-slate-50 p-3 border-b border-slate-200 flex flex-row items-center justify-between space-y-0">
                            <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Project Areas</h3>
                            <Button variant="ghost" size="sm" onClick={addRoom} className="h-6 px-2 text-[9px] font-black uppercase text-slate-900 border border-slate-900 hover:bg-slate-900 hover:text-white rounded-none">
                                <Plus className="w-3 h-3 mr-1" /> Add Room
                            </Button>
                        </CardHeader>
                        <CardContent className="p-2 space-y-1">
                            {rooms.map(room => (
                                <div
                                    key={room}
                                    className={cn(
                                        "px-4 py-3 flex items-center justify-between cursor-pointer border transition-all",
                                        activeRoom === room
                                            ? "bg-slate-900 border-slate-900 text-white shadow-lg"
                                            : "bg-white border-transparent text-slate-600 hover:border-slate-200"
                                    )}
                                    onClick={() => setActiveRoom(room)}
                                >
                                    <span className="text-[11px] font-bold tracking-wide">{room}</span>
                                    {activeRoom === room && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />}
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content: Quotation Editor */}
                <div className="lg:col-span-3 space-y-12">
                    {rooms.map((room) => {
                        const items = lineItems.filter(li => li.roomName === room);
                        if (items.length === 0 && room !== activeRoom) return null;

                        return (
                            <div key={room} className="space-y-4 animate-in fade-in duration-500">
                                <div className="bg-slate-900 px-6 py-2.5 flex justify-between items-center relative">
                                    <div className="flex items-center gap-4">
                                        <div className="w-2 h-2 bg-white" />
                                        <h3 className="text-xs text-white font-bold uppercase tracking-[0.4em]">{room}</h3>
                                    </div>
                                    <div className="flex items-center gap-6">
                                        <span className="font-mono text-[11px] font-bold text-slate-400">Section Subtotal: <span className="text-white">Rs. {calculateRoomTotal(room).toLocaleString()}</span></span>
                                        <button
                                            onClick={() => removeRoom(room)}
                                            className="text-slate-500 hover:text-red-400 transition-colors"
                                        >
                                            <Trash className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>

                                <div className="border-x border-b border-slate-900 overflow-hidden bg-slate-50/20 backdrop-blur-sm">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-slate-200/50 border-y border-slate-900">
                                                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900">Item Name</th>
                                                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900">Material</th>
                                                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900">Details / Specs</th>
                                                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900 text-center">Qty</th>
                                                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900 text-right">Rate</th>
                                                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900 text-right">Total</th>
                                                <th className="px-4 py-4 w-10"></th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 bg-white">
                                            {items.map((item) => (
                                                <tr key={item.id} className="group hover:bg-slate-50/50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <Input
                                                            value={item.item || ""}
                                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateItem(item.id, { item: e.target.value })}
                                                            className="h-8 border-none p-0 focus-visible:ring-0 font-bold text-sm bg-transparent"
                                                        />
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <Select
                                                            value={item.material}
                                                            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => updateItem(item.id, { material: e.target.value })}
                                                            className="h-7 py-0 px-2 border-slate-200 text-[10px] font-bold uppercase rounded-none"
                                                        >
                                                            <option value="MDF">MDF</option>
                                                            <option value="MR">MR</option>
                                                            <option value="BWR">BWR</option>
                                                            <option value="BWP_ROYAL">BWP Royal</option>
                                                            <option value="BWP_CENTURY">BWP Century</option>
                                                        </Select>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <Input
                                                            value={item.details || ""}
                                                            placeholder="6'0 x 3'0 or Custom Specs"
                                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateItem(item.id, { details: e.target.value })}
                                                            className="h-7 border-none p-0 focus-visible:ring-0 text-xs font-mono bg-transparent"
                                                        />
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <Input
                                                            type="number"
                                                            value={item.quantity || 1}
                                                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateItem(item.id, { quantity: parseInt(e.target.value) || 0 })}
                                                            className="h-8 w-12 border-none p-0 focus-visible:ring-0 text-center text-sm font-bold mx-auto bg-transparent"
                                                        />
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <span className="text-[10px] text-slate-300">Rs.</span>
                                                            <Input
                                                                type="number"
                                                                value={item.amount || 0}
                                                                onChange={(e: React.ChangeEvent<HTMLInputElement>) => updateItem(item.id, { amount: parseFloat(e.target.value) || 0 })}
                                                                className="h-8 w-24 border-none p-0 focus-visible:ring-0 text-right text-xs font-mono font-bold bg-transparent"
                                                            />
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-right bg-slate-50/50">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <span className="text-[10px] text-slate-400">Rs.</span>
                                                            <span className="w-full text-sm font-bold font-mono text-slate-900">
                                                                {getItemComputedTotal(item).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-4 text-right">
                                                        <button
                                                            onClick={() => removeItem(item.id)}
                                                            className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                                        >
                                                            <Trash className="w-4 h-4" />
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                            {items.length === 0 && (
                                                <tr>
                                                    <td colSpan={7} className="px-6 py-12 text-center">
                                                        <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest italic flex items-center justify-center gap-2">
                                                            <Plus className="w-3 h-3" /> Select items from the catalog for this room
                                                        </p>
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                        {items.length > 0 && (
                                            <tfoot>
                                                <tr className="bg-slate-100/50 border-t border-slate-900">
                                                    <td colSpan={5} className="px-6 py-3 text-right text-[10px] font-black uppercase tracking-widest text-slate-500">
                                                        {room} Subtotal
                                                    </td>
                                                    <td className="px-6 py-3 text-right font-mono font-bold text-slate-900">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <span className="text-[10px] text-slate-400">Rs.</span>
                                                            <span className="w-full font-bold font-mono text-slate-900">
                                                                {calculateRoomTotal(room).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td />
                                                </tr>
                                            </tfoot>
                                        )}
                                    </table>
                                </div>
                            </div>
                        );
                    })}

                    {lineItems.length === 0 && (
                        <div className="h-96 border-4 border-dashed border-slate-100 flex flex-col items-center justify-center text-slate-300 bg-white">
                            <Calculator className="w-16 h-16 opacity-10 mb-6" />
                            <p className="text-xl font-serif italic text-slate-400">Initialize your quotation by adding items to project areas.</p>
                            <div className="mt-8 flex gap-4">
                                <Button variant="outline" onClick={addRoom} className="rounded-none border-slate-300 uppercase text-[10px] font-bold tracking-widest">
                                    <Plus className="w-4 h-4 mr-2" /> Add a Room
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Final Summary Card */}
                    <div className="flex justify-end pt-12 border-t-2 border-slate-900">
                        <div className="w-full max-w-lg space-y-4">
                            <div className="bg-white border-2 border-slate-900 p-8 space-y-6 shadow-[12px_12px_0_0_rgba(15,23,42,0.05)]">
                                <div className="space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-400">Gross Estimation</span>
                                        <span className="font-mono font-bold text-slate-900 italic">Rs. {subtotal.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-400">Contractual Discount</span>
                                            <span className="text-[9px] text-slate-300 uppercase tracking-tighter">Applied on subtotal</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-mono text-slate-300">(-) Rs.</span>
                                            <Input
                                                type="number"
                                                value={discount}
                                                onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                                                className="h-8 w-32 text-right border-none p-0 focus-visible:ring-0 font-bold bg-slate-50/50 px-2 rounded-none"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center pt-2">
                                        <h2 className="text-sm font-black uppercase tracking-[0.3em] text-slate-900">Final Quote Value</h2>
                                        <div className="flex flex-col items-end">
                                            <span className="text-2xl font-mono font-black text-slate-900 tracking-tighter">Rs. {finalPrice.toLocaleString()}</span>
                                            <span className="text-[9px] text-slate-400 uppercase font-medium">Incl. standard materials & execution</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="pt-6 space-y-4 border-t-2 border-slate-900">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Validity</Label>
                                            <Input
                                                type="date"
                                                value={validUntil}
                                                onChange={(e) => setValidUntil(e.target.value)}
                                                className="rounded-none border-slate-900 h-9 text-xs font-bold"
                                            />
                                        </div>
                                        <div className="flex flex-col justify-end">
                                            <div className="p-3 bg-slate-50 border border-slate-200 flex items-start gap-2">
                                                <CheckCircle2 className="w-3 h-3 text-slate-900 mt-0.5" />
                                                <p className="text-[9px] text-slate-500 font-medium uppercase leading-relaxed">
                                                    Quote valid for 30 days.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

