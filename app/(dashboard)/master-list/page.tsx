"use client";

import { useEffect, useState } from "react";
import { PriceListItem, INITIAL_PRICE_LIST } from "@/lib/prices";
import { Card, CardContent, CardHeader, CardTitle, Input, Select } from "@/components/ui/core";
import { Button } from "@/components/ui/button";
import { Save, Plus, Trash, Loader2, CheckCircle2, History, Database, Star, RotateCcw, Eye, Edit2, X } from "lucide-react";
import { CatalogItem } from "@/types";
import { cn } from "@/lib/utils";

import { PageHeader } from "@/components/dashboard/page-header";

export default function MasterListPage() {
    const [priceList, setPriceList] = useState<PriceListItem[]>([]);
    const [history, setHistory] = useState<any[]>([]);
    const [presets, setPresets] = useState<CatalogItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [activeTab, setActiveTab] = useState<'master' | 'history' | 'presets'>('master');
    const [previewVersion, setPreviewVersion] = useState<PriceListItem[] | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        const [pricesRes, historyRes, presetsRes] = await Promise.all([
            fetch('/api/prices').then(res => res.json()),
            fetch('/api/prices?mode=history').then(res => res.json()),
            fetch('/api/presets').then(res => res.json())
        ]);
        setPriceList(pricesRes);
        setHistory(historyRes);
        setPresets(presetsRes);
        setIsLoading(false);
    };

    const updateItem = (id: string, updates: Partial<PriceListItem>) => {
        setPriceList(priceList.map(item => item.id === id ? { ...item, ...updates } : item));
    };

    const updateRate = (id: string, material: string, rate: number) => {
        setPriceList(priceList.map(item => {
            if (item.id !== id) return item;
            return {
                ...item,
                rates: { ...item.rates, [material]: rate }
            };
        }));
    };

    const addItem = () => {
        const newItem: PriceListItem = {
            id: Math.random().toString(36).substr(2, 9),
            slNo: (priceList.length + 1).toString().padStart(2, '0'),
            item: "NEW ITEM",
            type: "PER_SQFT",
            rates: { MDF: 0, MR: 0, BWR: 0, BWP_ROYAL: 0, BWP_CENTURY: 0 }
        };
        setPriceList([newItem, ...priceList]);
    };

    const deleteItem = (id: string) => {
        setPriceList(priceList.filter(item => item.id !== id));
    };

    const saveList = async () => {
        setIsSaving(true);
        setMessage("");
        try {
            const res = await fetch('/api/prices', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(priceList)
            });
            if (res.ok) {
                setMessage("Master Price List updated and versioned.");
                fetchData(); // Refresh history
                setTimeout(() => setMessage(""), 3000);
            }
        } catch (e) { console.error(e); }
        finally { setIsSaving(false); }
    };

    // History Operations
    const renameVersion = async (sk: string, currentName: string) => {
        const newName = prompt("Enter version name:", currentName || "");
        if (newName === null) return;
        try {
            await fetch('/api/prices', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sk, name: newName })
            });
            fetchData();
        } catch (e) { console.error(e); }
    };

    const deleteVersion = async (sk: string) => {
        if (!confirm("Are you sure you want to permanentely delete this archive record?")) return;
        try {
            await fetch(`/api/prices?sk=${encodeURIComponent(sk)}`, { method: 'DELETE' });
            fetchData();
        } catch (e) { console.error(e); }
    };

    const restoreVersion = (versionData: PriceListItem[]) => {
        if (!confirm("Overwrite current editor with this version?")) return;
        setPriceList(versionData);
        setActiveTab('master');
        setPreviewVersion(null);
        setMessage("Version loaded into editor. Save to apply.");
    };

    // Presets Logic
    const addPresetFromMaster = (item: PriceListItem) => {
        const newPreset: CatalogItem = {
            id: `p-${Math.random().toString(36).substr(2, 5)}`,
            category: "OTHER",
            item: item.item,
            details: `Based on ${item.item} - Standard`,
            defaultUnitPrice: item.rates.MR || item.rates.FIXED || 0
        };
        setPresets([newPreset, ...presets]);
        setMessage("Added to presets. Switch tab to edit & save.");
        setTimeout(() => setMessage(""), 3000);
    };

    const addBlankPreset = () => {
        const newPreset: CatalogItem = {
            id: `p-${Math.random().toString(36).substr(2, 5)}`,
            category: "OTHER",
            item: "NEW PRESET",
            details: "Standard configuration details",
            defaultUnitPrice: 0
        };
        setPresets([newPreset, ...presets]);
    };

    const updatePreset = (id: string, updates: Partial<CatalogItem>) => {
        setPresets(presets.map(p => p.id === id ? { ...p, ...updates } : p));
    };

    const deletePreset = (id: string) => {
        setPresets(presets.filter(p => p.id !== id));
    };

    const savePresets = async () => {
        setIsSaving(true);
        try {
            const res = await fetch('/api/presets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(presets)
            });
            if (res.ok) {
                setMessage("Presets saved successfully.");
                setTimeout(() => setMessage(""), 3000);
            }
        } catch (e) { console.error(e); }
        finally { setIsSaving(false); }
    };


    if (isLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
            </div>
        );
    }

    const headerActions = (
        <div className="flex gap-3">
            {activeTab === 'master' && (
                <>
                    <Button variant="outline" className="rounded-none border-2 border-slate-900 font-bold uppercase px-6" onClick={addItem}>
                        <Plus className="w-4 h-4 mr-2" /> Add Item
                    </Button>
                    <Button className="rounded-none bg-slate-900 text-white font-bold uppercase px-8 hover:bg-slate-800" onClick={saveList} disabled={isSaving}>
                        {isSaving ? "Saving..." : "Save Prices"}
                    </Button>
                </>
            )}
            {activeTab === 'presets' && (
                <>
                    <Button variant="outline" className="rounded-none border-2 border-slate-900 font-bold uppercase px-6" onClick={addBlankPreset}>
                        <Plus className="w-4 h-4 mr-2" /> New Preset
                    </Button>
                    <Button className="rounded-none bg-slate-900 text-white font-bold uppercase px-8 hover:bg-slate-800" onClick={savePresets} disabled={isSaving}>
                        {isSaving ? "Saving..." : "Save Presets"}
                    </Button>
                </>
            )}
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-32 font-sans relative">
            <PageHeader
                title="Global Master Data"
                description="Configurable rates and presets for Atelier OS."
                actions={headerActions}
            />


            {/* Preview Overlay */}
            {previewVersion && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-8">
                    <Card className="max-w-5xl w-full bg-white rounded-none border-4 border-slate-900 max-h-[90vh] flex flex-col shadow-2xl">
                        <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
                            <div>
                                <h2 className="text-xl font-black uppercase tracking-widest">Version Preview</h2>
                                <p className="text-xs text-slate-400">ReadOnly snapshot. Restore to edit.</p>
                            </div>
                            <Button variant="ghost" className="text-white hover:bg-white/10" onClick={() => setPreviewVersion(null)}>
                                <X className="w-6 h-6" />
                            </Button>
                        </div>
                        <div className="flex-1 overflow-auto p-0">
                            <table className="w-full text-left border-collapse">
                                <thead className="sticky top-0 bg-slate-100 z-10 border-b-2 border-slate-200">
                                    <tr>
                                        <th className="px-4 py-3 text-[10px] font-bold uppercase">SL</th>
                                        <th className="px-4 py-3 text-[10px] font-bold uppercase">Item</th>
                                        <th className="px-4 py-3 text-[10px] font-bold uppercase">MDF</th>
                                        <th className="px-4 py-3 text-[10px] font-bold uppercase">MR</th>
                                        <th className="px-4 py-3 text-[10px] font-bold uppercase">BWR</th>
                                        <th className="px-4 py-3 text-[10px] font-bold uppercase">Fixed</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {previewVersion.map(item => (
                                        <tr key={item.id} className="text-sm">
                                            <td className="px-4 py-3 font-mono">{item.slNo}</td>
                                            <td className="px-4 py-3 font-bold">{item.item}</td>
                                            <td className="px-4 py-3 text-slate-500">{item.rates.MDF}</td>
                                            <td className="px-4 py-3 font-mono">{item.rates.MR}</td>
                                            <td className="px-4 py-3">{item.rates.BWR}</td>
                                            <td className="px-4 py-3 italic">{item.rates.FIXED || '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="p-4 border-t bg-slate-50 flex justify-end gap-3">
                            <Button variant="outline" className="rounded-none border-slate-900" onClick={() => setPreviewVersion(null)}>Close</Button>
                            <Button className="rounded-none bg-slate-900 text-white" onClick={() => restoreVersion(previewVersion)}>Restore This Version</Button>
                        </div>
                    </Card>
                </div>
            )}

            {/* Tabs */}
            <div className="flex border-b-2 border-slate-200">
                <button
                    onClick={() => setActiveTab('master')}
                    className={cn(
                        "px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] transition-all flex items-center gap-2",
                        activeTab === 'master' ? "border-b-4 border-slate-900 text-slate-900" : "text-slate-400 hover:text-slate-600"
                    )}
                >
                    <Database className="w-4 h-4" /> Price Master
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={cn(
                        "px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] transition-all flex items-center gap-2",
                        activeTab === 'history' ? "border-b-4 border-slate-900 text-slate-900" : "text-slate-400 hover:text-slate-600"
                    )}
                >
                    <History className="w-4 h-4" /> Version History
                </button>
                <button
                    onClick={() => setActiveTab('presets')}
                    className={cn(
                        "px-6 py-3 text-xs font-bold uppercase tracking-[0.2em] transition-all flex items-center gap-2",
                        activeTab === 'presets' ? "border-b-4 border-slate-900 text-slate-900" : "text-slate-400 hover:text-slate-600"
                    )}
                >
                    <Star className="w-4 h-4" /> Quotation Presets
                </button>
            </div>

            {message && (
                <div className="bg-slate-900 text-white p-4 flex items-center justify-between shadow-xl animate-in slide-in-from-top-4">
                    <div className="flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-400" />
                        <p className="text-sm font-bold uppercase tracking-widest">{message}</p>
                    </div>
                    <button onClick={() => setMessage("")} className="text-xs opacity-50 hover:opacity-100">Dismiss</button>
                </div>
            )}

            {activeTab === 'master' && (
                <Card className="rounded-none border-2 border-slate-900 shadow-none overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[1000px]">
                        <thead>
                            <tr className="bg-slate-900 text-white">
                                <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest">SL</th>
                                <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest">Item / Details</th>
                                <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest">Type</th>
                                <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest">MDF</th>
                                <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest">MR</th>
                                <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest">BWR</th>
                                <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest">Royal</th>
                                <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest">Century</th>
                                <th className="px-4 py-4 text-[10px] font-bold uppercase tracking-widest">Fixed</th>
                                <th className="px-4 py-4 w-10 text-center">Preset?</th>
                                <th className="px-4 py-4 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {priceList.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50 transition-colors group">
                                    <td className="px-4 py-4">
                                        <Input
                                            value={item.slNo}
                                            onChange={(e) => updateItem(item.id, { slNo: e.target.value })}
                                            className="w-10 h-8 text-[10px] font-mono border-none p-0 focus-visible:ring-0 bg-transparent"
                                        />
                                    </td>
                                    <td className="px-4 py-4">
                                        <Input
                                            value={item.item}
                                            onChange={(e) => updateItem(item.id, { item: e.target.value })}
                                            className="h-8 font-bold text-sm border-none p-0 focus-visible:ring-0 bg-transparent min-w-[200px]"
                                        />
                                    </td>
                                    <td className="px-4 py-4">
                                        <Select
                                            value={item.type}
                                            onChange={(e) => updateItem(item.id, { type: e.target.value as any })}
                                            className="h-8 py-0 px-2 rounded-none border-slate-200 text-[10px] font-bold uppercase"
                                        >
                                            <option value="PER_SQFT">PER SQFT</option>
                                            <option value="PER_PC">PER PC</option>
                                            <option value="FIXED">FIXED</option>
                                        </Select>
                                    </td>
                                    <td className="px-4 py-4">
                                        <Input
                                            type="number"
                                            value={item.rates.MDF || 0}
                                            onChange={(e) => updateRate(item.id, 'MDF', parseFloat(e.target.value))}
                                            className="w-20 h-8 text-xs font-mono border-slate-200 rounded-none bg-transparent"
                                        />
                                    </td>
                                    <td className="px-4 py-4">
                                        <Input
                                            type="number"
                                            value={item.rates.MR || 0}
                                            onChange={(e) => updateRate(item.id, 'MR', parseFloat(e.target.value))}
                                            className="w-20 h-8 text-xs font-mono border-slate-200 rounded-none bg-transparent font-bold"
                                        />
                                    </td>
                                    <td className="px-4 py-4">
                                        <Input
                                            type="number"
                                            value={item.rates.BWR || 0}
                                            onChange={(e) => updateRate(item.id, 'BWR', parseFloat(e.target.value))}
                                            className="w-20 h-8 text-xs font-mono border-slate-200 rounded-none bg-transparent"
                                        />
                                    </td>
                                    <td className="px-4 py-4">
                                        <Input
                                            type="number"
                                            value={item.rates.BWP_ROYAL || 0}
                                            onChange={(e) => updateRate(item.id, 'BWP_ROYAL', parseFloat(e.target.value))}
                                            className="w-20 h-8 text-xs font-mono border-slate-200 rounded-none bg-transparent"
                                        />
                                    </td>
                                    <td className="px-4 py-4">
                                        <Input
                                            type="number"
                                            value={item.rates.BWP_CENTURY || 0}
                                            onChange={(e) => updateRate(item.id, 'BWP_CENTURY', parseFloat(e.target.value))}
                                            className="w-20 h-8 text-xs font-mono border-slate-200 rounded-none bg-transparent"
                                        />
                                    </td>
                                    <td className="px-4 py-4">
                                        <Input
                                            type="number"
                                            value={item.rates.FIXED || 0}
                                            onChange={(e) => updateRate(item.id, 'FIXED', parseFloat(e.target.value))}
                                            className="w-20 h-8 text-xs font-mono border-slate-200 rounded-none bg-transparent italic"
                                        />
                                    </td>
                                    <td className="px-4 py-4 text-center">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-8 w-8 text-slate-300 hover:text-yellow-500"
                                            onClick={() => addPresetFromMaster(item)}
                                            title="Add to presets"
                                        >
                                            <Star className="w-4 h-4" />
                                        </Button>
                                    </td>
                                    <td className="px-4 py-4 text-right">
                                        <button onClick={() => deleteItem(item.id)} className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                                            <Trash className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {priceList.length === 0 && (
                                <tr>
                                    <td colSpan={11} className="p-20 text-center text-slate-400 italic font-serif">Empty list. Use "Add Item" to start.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </Card>
            )}

            {activeTab === 'history' && (
                <div className="space-y-4">
                    {history.length === 0 && <p className="text-center py-20 text-slate-400 italic font-serif">No archived versions found.</p>}
                    {history.map((version, idx) => (
                        <Card key={version.SK} className="rounded-none border-2 border-slate-200 shadow-none p-6 group">
                            <div className="flex justify-between items-center">
                                <div className="space-y-1">
                                    <div className="flex items-center gap-3">
                                        <p className="text-sm font-bold uppercase tracking-widest text-slate-900">
                                            {version.versionName || `Version ${history.length - idx}`}
                                        </p>
                                        <button onClick={() => renameVersion(version.SK, version.versionName)} className="text-slate-300 hover:text-slate-900 transition-colors">
                                            <Edit2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                    <p className="text-[10px] text-slate-400 font-mono">UUID: {version.SK.split('#')[1]}</p>
                                    <div className="flex gap-4 text-[10px] text-slate-500 font-medium">
                                        <span>User: {version.updatedBy || 'System'}</span>
                                        <span>Saved: {new Date(version.updatedAt).toLocaleString()}</span>
                                        <span className="text-slate-900 border-l border-slate-200 pl-3">{version.data?.length || 0} Items</span>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button variant="ghost" size="icon" className="h-9 w-9 border border-slate-200 rounded-none hover:bg-slate-50" onClick={() => setPreviewVersion(version.data)}>
                                        <Eye className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="rounded-none border-slate-900 flex gap-2 font-bold text-xs uppercase"
                                        onClick={() => restoreVersion(version.data)}
                                    >
                                        <RotateCcw className="w-3.5 h-3.5" /> Restore
                                    </Button>
                                    <button onClick={() => deleteVersion(version.SK)} className="p-2 text-slate-200 hover:text-red-500 transition-colors">
                                        <Trash className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            )}

            {activeTab === 'presets' && (
                <Card className="rounded-none border-2 border-slate-900 shadow-none overflow-hidden">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-900 text-white">
                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest">Category</th>
                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest">Item Name</th>
                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest">Default Details</th>
                                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest">Preset Rate (MR)</th>
                                <th className="px-6 py-4 w-10"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {presets.map((preset) => (
                                <tr key={preset.id} className="hover:bg-slate-50 transition-colors group bg-white">
                                    <td className="px-6 py-4">
                                        <Select
                                            value={preset.category}
                                            onChange={(e) => updatePreset(preset.id, { category: e.target.value })}
                                            className="h-8 py-0 px-2 rounded-none border-slate-200 text-[10px] font-bold uppercase"
                                        >
                                            <option value="KITCHEN">Kitchen</option>
                                            <option value="BEDROOM">Bedroom</option>
                                            <option value="LIVING & DINING">Living & Dining</option>
                                            <option value="OTHER">Other</option>
                                        </Select>
                                    </td>
                                    <td className="px-6 py-4">
                                        <Input
                                            value={preset.item}
                                            onChange={(e) => updatePreset(preset.id, { item: e.target.value })}
                                            className="h-8 font-bold text-sm border-none p-0 focus-visible:ring-0 bg-transparent"
                                        />
                                    </td>
                                    <td className="px-6 py-4">
                                        <Input
                                            value={preset.details}
                                            onChange={(e) => updatePreset(preset.id, { details: e.target.value })}
                                            className="h-8 text-xs italic border-none p-0 focus-visible:ring-0 bg-transparent text-slate-500"
                                        />
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-1 font-mono font-bold">
                                            <span className="text-xs text-slate-400">Rs.</span>
                                            <Input
                                                type="number"
                                                value={preset.defaultUnitPrice}
                                                onChange={(e) => updatePreset(preset.id, { defaultUnitPrice: parseFloat(e.target.value) })}
                                                className="h-8 w-24 border-none p-0 focus-visible:ring-0 bg-transparent"
                                            />
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => deletePreset(preset.id)} className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                                            <Trash className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {presets.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-20 text-center text-slate-400 italic">No curated presets available. Add some from Price Master.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </Card>
            )}
        </div>
    );
}
