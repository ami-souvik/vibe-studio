"use client";

import { useEffect, useState } from "react";
import { PriceListItem } from "@/lib/prices";
import { Card, Input, Select } from "@/components/ui/core";
import { Button } from "@/components/ui/button";
import {
  Search,
  Plus,
  Trash,
  Loader2,
  CheckCircle2,
  History,
  Database,
  RotateCcw,
  Eye,
  Edit2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyTable } from "@/components/layout/empty-table";

interface PriceListHistory {
  SK: string;
  versionName?: string;
  updatedBy?: string;
  updatedAt: string;
  data: PriceListItem[];
}

export default function MasterListPage() {
  const [priceList, setPriceList] = useState<PriceListItem[]>([]);
  const [history, setHistory] = useState<PriceListHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [activeTab, setActiveTab] = useState<"master" | "history">("master");
  const [previewVersion, setPreviewVersion] = useState<PriceListItem[] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [changedRows, setChangedRows] = useState<Set<string>>(new Set());
  const [addedRows, setAddedRows] = useState<Set<string>>(new Set());
  const [changedCells, setChangedCells] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    const [pricesRes, historyRes] = await Promise.all([
      fetch("/api/prices").then((res) => res.json()),
      fetch("/api/prices?mode=history").then((res) => res.json()),
    ]);
    setPriceList(pricesRes);
    setHistory(historyRes);
    setChangedRows(new Set());
    setAddedRows(new Set());
    setChangedCells(new Set());
    setIsLoading(false);
  };

  const updateItem = (id: string, updates: Partial<PriceListItem>) => {
    setPriceList(priceList.map((item) => (item.id === id ? { ...item, ...updates } : item)));
    setChangedRows((prev) => new Set(prev).add(id));
    const newCells = new Set(changedCells);
    Object.keys(updates).forEach((key) => {
      newCells.add(`${id}-${key}`);
    });
    setChangedCells(newCells);
  };

  const updateRate = (id: string, material: string, rate: number) => {
    setPriceList(
      priceList.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          rates: { ...item.rates, [material]: rate },
        };
      })
    );
    setChangedRows((prev) => new Set(prev).add(id));
    setChangedCells((prev) => new Set(prev).add(`${id}-rate-${material}`));
  };

  const addItem = () => {
    const newItem: PriceListItem = {
      id: Math.random().toString(36).substr(2, 9),
      slNo: (priceList.length + 1).toString().padStart(2, "0"),
      item: "NEW ITEM",
      type: "PER_SQFT",
      rates: { MDF: 0, MR: 0, BWR_303: 0, BWP_710: 0, BWP_CENTURY: 0 },
    };
    setPriceList([newItem, ...priceList]);
    setChangedRows((prev) => new Set(prev).add(newItem.id));
    setAddedRows((prev) => new Set(prev).add(newItem.id));
  };

  const deleteItem = (id: string) => {
    if (!confirm("Are you sure? This item will be removed from future estimations.")) return;
    setPriceList(priceList.filter((item) => item.id !== id));
  };

  const saveList = async () => {
    setIsSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/prices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(priceList),
      });
      if (res.ok) {
        setMessage("Master Price List updated and versioned.");
        fetchData();
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const renameVersion = async (sk: string, currentName?: string) => {
    const newName = prompt("Enter version name:", currentName || "");
    if (newName === null) return;
    try {
      await fetch("/api/prices", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sk, name: newName }),
      });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const deleteVersion = async (sk: string) => {
    if (!confirm("Are you sure you want to permanentely delete this archive record?")) return;
    try {
      await fetch(`/api/prices?sk=${encodeURIComponent(sk)}`, { method: "DELETE" });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  const restoreVersion = (versionData: PriceListItem[]) => {
    if (!confirm("Overwrite current editor with this version?")) return;
    setPriceList(versionData);
    setActiveTab("master");
    setPreviewVersion(null);
    setMessage("Version loaded into editor. Save to apply.");
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-slate-300" />
      </div>
    );
  }

  const filteredList = priceList.filter(
    (item) =>
      item.item.toLowerCase().includes(searchQuery.toLowerCase()) || item.slNo.includes(searchQuery)
  );

  return (
    <PageContainer>
      <PageHeader
        title="Global Master Data"
        description="Manage core rates for materials and standardized items."
        actions={
          <div className="flex gap-3">
            {activeTab === "master" && (
              <>
                <Button variant="outline" className="rounded-full px-6 font-bold" onClick={addItem}>
                  <Plus className="w-4 h-4 mr-2" /> Add Item
                </Button>
                <Button
                  className="rounded-full bg-zinc-900 text-white font-bold px-8"
                  onClick={saveList}
                  disabled={isSaving}
                >
                  {isSaving ? "Saving..." : "Save Prices"}
                </Button>
              </>
            )}
          </div>
        }
      />

      {/* Preview Overlay */}
      {previewVersion && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-8">
          <Card className="max-w-5xl w-full bg-white rounded-[32px] border border-slate-100 max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="border-b border-slate-100 px-8 py-6 flex justify-between items-center bg-slate-50/50">
              <div>
                <h2 className="text-xl font-bold text-zinc-900">Version Preview</h2>
                <p className="text-xs font-medium text-slate-400 mt-1">
                  ReadOnly snapshot. Restore to edit.
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full"
                onClick={() => setPreviewVersion(null)}
              >
                <X className="w-5 h-5 text-slate-400" />
              </Button>
            </div>
            <div className="flex-1 overflow-auto p-0">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-white z-10 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                      SL
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Item
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">
                      MDF
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">
                      MR
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">
                      BWR 303
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">
                      BWP 710
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">
                      Century
                    </th>
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">
                      Fixed
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {previewVersion.map((item) => (
                    <tr
                      key={item.id}
                      className="text-sm group hover:bg-slate-50/30 transition-colors"
                    >
                      <td className="px-6 py-4 font-mono text-xs text-slate-400">{item.slNo}</td>
                      <td className="px-6 py-4 font-bold text-zinc-900">{item.item}</td>
                      <td className="px-6 py-4 text-center font-mono text-zinc-600">
                        {item.rates.MDF}
                      </td>
                      <td className="px-6 py-4 text-center font-mono text-zinc-600 font-bold">
                        {item.rates.MR}
                      </td>
                      <td className="px-6 py-4 text-center font-mono text-zinc-600">
                        {item.rates.BWR_303}
                      </td>
                      <td className="px-6 py-4 text-center font-mono text-zinc-600">
                        {item.rates.BWP_710}
                      </td>
                      <td className="px-6 py-4 text-center font-mono text-zinc-900 font-bold">
                        {item.rates.BWP_CENTURY}
                      </td>
                      <td className="px-6 py-4 text-center font-mono italic text-slate-400">
                        {item.rates.FIXED || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-6 border-t border-slate-100 bg-slate-50/80 backdrop-blur-sm flex justify-end gap-3">
              <Button
                variant="ghost"
                className="rounded-full px-6 font-bold text-slate-500"
                onClick={() => setPreviewVersion(null)}
              >
                Close
              </Button>
              <Button
                className="rounded-full bg-zinc-900 text-white px-8 font-bold"
                onClick={() => restoreVersion(previewVersion)}
              >
                Restore This Version
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-8 border-b border-slate-100 mt-8 mb-8">
        <button
          onClick={() => setActiveTab("master")}
          className={cn(
            "pb-4 text-xs font-bold uppercase tracking-[0.2em] transition-all flex items-center gap-2 relative",
            activeTab === "master" ? "text-zinc-900" : "text-slate-400 hover:text-slate-600"
          )}
        >
          <Database className="w-4 h-4" /> Price Master
          {activeTab === "master" && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-900 rounded-t-full" />
          )}
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={cn(
            "pb-4 text-xs font-bold uppercase tracking-[0.2em] transition-all flex items-center gap-2 relative",
            activeTab === "history" ? "text-zinc-900" : "text-slate-400 hover:text-slate-600"
          )}
        >
          <History className="w-4 h-4" /> Version History
          {activeTab === "history" && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-zinc-900 rounded-t-full" />
          )}
        </button>
      </div>

      {message && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[110] bg-zinc-900 text-white px-6 py-4 rounded-2xl flex items-center gap-4 shadow-2xl animate-in slide-in-from-bottom-8">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <p className="text-sm font-bold uppercase tracking-widest">{message}</p>
          <button onClick={() => setMessage("")} className="ml-4 hover:opacity-70">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {activeTab === "master" && (
        <div className="space-y-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search master items..."
              className="pl-10 h-12 rounded-xl border-slate-200 bg-white shadow-sm"
            />
          </div>

          <div className="bg-white border border-slate-100 rounded-[32px] shadow-sm overflow-hidden overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1200px]">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-900 text-center w-20">
                    SL
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-900">
                    Item Name / Particulars
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-900 w-32">
                    Type
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-900 text-center">
                    MDF
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-900 text-center">
                    MR
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-900 text-center">
                    BWR 303
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-900 text-center">
                    BWP 710
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-900 text-center">
                    Century
                  </th>
                  <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-zinc-900 text-center">
                    Fixed
                  </th>
                  <th className="px-6 py-5 w-20"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredList.map((item) => (
                  <tr
                    key={item.id}
                    className={cn(
                      "group relative hover:bg-slate-50/50 transition-colors",
                      addedRows.has(item.id) && "bg-emerald-50/30 hover:bg-emerald-50/50",
                      !addedRows.has(item.id) &&
                        changedRows.has(item.id) &&
                        "bg-yellow-50/30 hover:bg-yellow-50/50"
                    )}
                  >
                    <td className="px-6 py-5 relative">
                      {changedRows.has(item.id) && (
                        <div
                          className={cn(
                            "absolute left-0 top-3 bottom-3 w-1 rounded-r-full",
                            addedRows.has(item.id) ? "bg-emerald-500" : "bg-yellow-500"
                          )}
                        />
                      )}
                      <Input
                        value={item.slNo}
                        onChange={(e) => updateItem(item.id, { slNo: e.target.value })}
                        className={cn(
                          "w-full h-8 text-[11px] font-mono border-none p-0 focus-visible:ring-0 bg-transparent text-center",
                          changedCells.has(`${item.id}-slNo`) && "text-yellow-600 font-bold"
                        )}
                      />
                    </td>
                    <td className="px-6 py-5">
                      <Input
                        value={item.item}
                        onChange={(e) => updateItem(item.id, { item: e.target.value })}
                        className={cn(
                          "h-8 font-bold text-sm border-none p-0 focus-visible:ring-0 bg-transparent",
                          changedCells.has(`${item.id}-item`) &&
                            "text-yellow-600 bg-yellow-50/50 px-2 -ml-2 rounded-lg"
                        )}
                      />
                    </td>
                    <td className="px-6 py-5">
                      <Select
                        value={item.type}
                        onChange={(e) =>
                          updateItem(item.id, { type: e.target.value as PriceListItem["type"] })
                        }
                        className={cn(
                          "h-8 py-0 px-2 rounded-lg border-slate-100 bg-white text-[10px] font-bold uppercase",
                          changedCells.has(`${item.id}-type`) && "border-yellow-400 bg-yellow-50/50"
                        )}
                      >
                        <option value="PER_SQFT">PER SQFT</option>
                        <option value="PER_PC">PER PC</option>
                        <option value="FIXED">FIXED</option>
                      </Select>
                    </td>
                    <td className="px-6 py-5">
                      <Input
                        type="number"
                        value={item.rates.MDF || 0}
                        onChange={(e) => updateRate(item.id, "MDF", parseFloat(e.target.value))}
                        className={cn(
                          "w-20 mx-auto h-8 text-xs font-mono border-slate-100 rounded-lg bg-white text-center",
                          changedCells.has(`${item.id}-rate-MDF`) &&
                            "border-yellow-300 bg-yellow-50"
                        )}
                      />
                    </td>
                    <td className="px-6 py-5">
                      <Input
                        type="number"
                        value={item.rates.MR || 0}
                        onChange={(e) => updateRate(item.id, "MR", parseFloat(e.target.value))}
                        className={cn(
                          "w-20 mx-auto h-8 text-xs font-mono border-slate-100 rounded-lg bg-white font-bold text-center",
                          changedCells.has(`${item.id}-rate-MR`) && "border-yellow-300 bg-yellow-50"
                        )}
                      />
                    </td>
                    <td className="px-6 py-5">
                      <Input
                        type="number"
                        value={item.rates.BWR_303 || 0}
                        onChange={(e) => updateRate(item.id, "BWR_303", parseFloat(e.target.value))}
                        className={cn(
                          "w-20 mx-auto h-8 text-xs font-mono border-slate-100 rounded-lg bg-white text-center",
                          changedCells.has(`${item.id}-rate-BWR_303`) &&
                            "border-yellow-300 bg-yellow-50"
                        )}
                      />
                    </td>
                    <td className="px-6 py-5">
                      <Input
                        type="number"
                        value={item.rates.BWP_710 || 0}
                        onChange={(e) => updateRate(item.id, "BWP_710", parseFloat(e.target.value))}
                        className={cn(
                          "w-20 mx-auto h-8 text-xs font-mono border-slate-100 rounded-lg bg-white text-center",
                          changedCells.has(`${item.id}-rate-BWP_710`) &&
                            "border-yellow-300 bg-yellow-50"
                        )}
                      />
                    </td>
                    <td className="px-6 py-5">
                      <Input
                        type="number"
                        value={item.rates.BWP_CENTURY || 0}
                        onChange={(e) =>
                          updateRate(item.id, "BWP_CENTURY", parseFloat(e.target.value))
                        }
                        className={cn(
                          "w-20 mx-auto h-8 text-xs font-mono border-slate-100 rounded-lg bg-white text-center",
                          changedCells.has(`${item.id}-rate-BWP_CENTURY`) &&
                            "border-yellow-300 bg-yellow-50"
                        )}
                      />
                    </td>
                    <td className="px-6 py-5">
                      <Input
                        type="number"
                        value={item.rates.FIXED || 0}
                        onChange={(e) => updateRate(item.id, "FIXED", parseFloat(e.target.value))}
                        className={cn(
                          "w-20 mx-auto h-8 text-xs font-mono border-slate-100 rounded-lg bg-white italic text-center",
                          changedCells.has(`${item.id}-rate-FIXED`) &&
                            "border-yellow-300 bg-yellow-50 font-bold"
                        )}
                      />
                    </td>
                    <td className="px-6 py-5 text-right">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => deleteItem(item.id)}
                        className="text-slate-300 hover:text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
                {filteredList.length === 0 && (
                  <tr>
                    <td colSpan={10} className="p-24 text-center">
                      <p className="text-slate-400 font-medium tracking-wide uppercase text-[10px]">
                        No artifacts found matching your query
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "history" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {history.length === 0 && (
            <div className="col-span-full">
              <EmptyTable label="Archived Versions" onAction={() => setActiveTab("master")} />
            </div>
          )}
          {history.map((version, idx) => (
            <Card
              key={version.SK}
              className="rounded-[28px] border border-slate-100 shadow-sm p-8 group hover:shadow-md transition-all bg-white"
            >
              <div className="flex flex-col h-full space-y-6">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h4 className="text-lg font-bold text-zinc-900 leading-tight">
                        {version.versionName || `Snapshot ${history.length - idx}`}
                      </h4>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => renameVersion(version.SK, version.versionName)}
                        className="text-slate-300 hover:text-zinc-900 rounded-full h-7 w-7"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    <p className="text-[10px] font-mono text-slate-300 uppercase tracking-tighter">
                      HASH: {version.SK.split("#")[1].slice(0, 12)}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 text-slate-400 border border-slate-100">
                    <History className="w-5 h-5" />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 border-y border-slate-50 py-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">
                      Curator
                    </p>
                    <p className="text-xs font-bold text-zinc-600">
                      {version.updatedBy || "Architect Admin"}
                    </p>
                  </div>
                  <div className="space-y-1 border-l border-slate-100 pl-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">
                      Committed
                    </p>
                    <p className="text-xs font-bold text-zinc-600">
                      {new Date(version.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="space-y-1 border-l border-slate-100 pl-4">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-left">
                      Scale
                    </p>
                    <p className="text-xs font-bold text-zinc-600">
                      {version.data?.length || 0} Data Points
                    </p>
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    variant="ghost"
                    className="flex-1 rounded-full font-bold text-xs uppercase tracking-widest text-slate-400 hover:text-zinc-900 hover:bg-slate-50"
                    onClick={() => setPreviewVersion(version.data)}
                  >
                    <Eye className="w-4 h-4 mr-2" /> Inspect
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 rounded-full border-slate-200 font-bold text-xs uppercase tracking-widest text-zinc-600"
                    onClick={() => restoreVersion(version.data)}
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-2" /> Rollback
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteVersion(version.SK)}
                    className="h-10 w-10 text-slate-200 hover:text-red-500 rounded-full"
                  >
                    <Trash className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
