"use client";

import { useEffect, useState } from "react";
import { PriceListItem } from "@/lib/prices";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  CardContent,
} from "@/components/ui/core";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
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
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [previewVersion, setPreviewVersion] = useState<PriceListItem[] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const [changedRows, setChangedRows] = useState<Set<string>>(new Set());
  const [addedRows, setAddedRows] = useState<Set<string>>(new Set());
  const [changedCells, setChangedCells] = useState<Set<string>>(new Set());
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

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
      profitAmount: 0,
    };
    setPriceList([newItem, ...priceList]);
    setChangedRows((prev) => new Set(prev).add(newItem.id));
    setAddedRows((prev) => new Set(prev).add(newItem.id));
  };

  const deleteItem = (id: string) => {
    setItemToDelete(id);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      setPriceList(priceList.filter((item) => item.id !== itemToDelete));
      setItemToDelete(null);
    }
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
    setIsHistoryOpen(false);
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
            <Button
              variant="outline"
              className="rounded-full px-6 font-bold"
              onClick={() => setIsHistoryOpen(true)}
            >
              <History className="w-4 h-4 mr-2" /> View Backups
            </Button>
            <Button
              className="rounded-full bg-zinc-900 text-white font-bold px-8"
              onClick={saveList}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save Prices"}
            </Button>
          </div>
        }
      />

      {/* Preview Overlay */}
      <Dialog open={!!previewVersion} onOpenChange={(open) => !open && setPreviewVersion(null)}>
        <DialogContent className="max-w-5xl h-[85vh] p-0 flex flex-col border-none shadow-2xl bg-white overflow-hidden rounded-[32px]">
          <DialogHeader className="p-8 border-b border-slate-50 flex flex-row items-center justify-between shrink-0">
            <div className="space-y-1">
              <DialogTitle className="text-2xl font-black text-zinc-900 leading-none">
                Item Details
              </DialogTitle>
              <DialogDescription className="text-slate-400 font-bold uppercase text-[10px] tracking-widest mt-1">
                Reviewing Point-in-time Snapshot
              </DialogDescription>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-auto p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">SL</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead className="text-center">MDF</TableHead>
                  <TableHead className="text-center">MR</TableHead>
                  <TableHead className="text-center">BWR 303</TableHead>
                  <TableHead className="text-center">BWP 710</TableHead>
                  <TableHead className="text-center">Century</TableHead>
                  <TableHead className="text-center">Fixed</TableHead>
                  <TableHead className="text-center text-emerald-600">Profit (₹)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {previewVersion?.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-xs text-slate-400">{item.slNo}</TableCell>
                    <TableCell className="font-bold text-zinc-900">{item.item}</TableCell>
                    <TableCell className="text-center font-mono text-zinc-600">
                      {item.rates.MDF}
                    </TableCell>
                    <TableCell className="text-center font-mono text-zinc-600 font-bold">
                      {item.rates.MR}
                    </TableCell>
                    <TableCell className="text-center font-mono text-zinc-600">
                      {item.rates.BWR_303}
                    </TableCell>
                    <TableCell className="text-center font-mono text-zinc-600">
                      {item.rates.BWP_710}
                    </TableCell>
                    <TableCell className="text-center font-mono text-zinc-900 font-bold">
                      {item.rates.BWP_CENTURY}
                    </TableCell>
                    <TableCell className="text-center font-mono italic text-slate-400">
                      {item.rates.FIXED || "-"}
                    </TableCell>
                    <TableCell className="text-center font-mono text-emerald-600 font-bold">
                      {item.profitAmount || "-"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <DialogFooter className="p-6 border-t border-slate-100 bg-slate-50/80 backdrop-blur-sm flex justify-end gap-3 shrink-0">
            <Button
              variant="ghost"
              onClick={() => setPreviewVersion(null)}
              className="rounded-full font-bold text-xs uppercase"
            >
              Dismiss
            </Button>
            <Button
              onClick={() => {
                if (previewVersion) restoreVersion(previewVersion);
                setPreviewVersion(null);
              }}
              className="rounded-full bg-zinc-900 text-white px-8 font-bold text-xs uppercase"
            >
              Restore Snapshot
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {message && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[110] bg-zinc-900 text-white px-6 py-4 rounded-2xl flex items-center gap-4 shadow-2xl animate-in slide-in-from-bottom-8">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <p className="text-sm font-bold uppercase tracking-widest">{message}</p>
          <button onClick={() => setMessage("")} className="ml-4 hover:opacity-70">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="space-y-6 mt-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search master items..."
            className="pl-10 h-12 rounded-xl border-slate-200 bg-white shadow-sm"
          />
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-2xl bg-white shadow-sm">
          <Table className="min-w-[1200px]">
            <TableHeader>
              <TableRow>
                <TableHead className="text-center w-20">SL</TableHead>
                <TableHead>Item Name / Particulars</TableHead>
                <TableHead className="w-32">Type</TableHead>
                <TableHead className="text-center">MDF</TableHead>
                <TableHead className="text-center">MR</TableHead>
                <TableHead className="text-center">BWR 303</TableHead>
                <TableHead className="text-center">BWP 710</TableHead>
                <TableHead className="text-center">Century</TableHead>
                <TableHead className="text-center">Fixed</TableHead>
                <TableHead className="w-24 text-center text-emerald-600">Profit(₹)</TableHead>
                <TableHead className="w-20"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredList.map((item) => (
                <TableRow
                  key={item.id}
                  className={cn(
                    addedRows.has(item.id) && "bg-emerald-50/30 hover:bg-emerald-50/50",
                    !addedRows.has(item.id) &&
                      changedRows.has(item.id) &&
                      "bg-yellow-50/30 hover:bg-yellow-50/50"
                  )}
                >
                  <TableCell className="relative">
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
                        "w-full border-none p-0 focus-visible:ring-0 bg-transparent text-center font-mono text-xs",
                        changedCells.has(`${item.id}-slNo`) && "text-yellow-600 font-bold"
                      )}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={item.item}
                      onChange={(e) => updateItem(item.id, { item: e.target.value })}
                      className={cn(
                        "font-bold border-none p-0 focus-visible:ring-0 bg-transparent",
                        changedCells.has(`${item.id}-item`) &&
                          "text-yellow-600 bg-yellow-50/50 px-2 -ml-2 rounded-lg"
                      )}
                    />
                  </TableCell>
                  <TableCell>
                    <Select
                      value={item.type}
                      onValueChange={(val) =>
                        updateItem(item.id, { type: val as PriceListItem["type"] })
                      }
                    >
                      <SelectTrigger
                        className={cn(
                          "h-8 py-0 px-2 rounded-lg text-[10px] font-black uppercase",
                          changedCells.has(`${item.id}-type`) && "border-yellow-400 bg-yellow-50/50"
                        )}
                      >
                        <SelectValue placeholder="Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PER_SQFT">PER SQFT</SelectItem>
                        <SelectItem value="PER_PC">PER PC</SelectItem>
                        <SelectItem value="FIXED">FIXED</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={item.rates.MDF || 0}
                      onChange={(e) => updateRate(item.id, "MDF", parseFloat(e.target.value))}
                      className={cn(
                        "w-20 mx-auto text-center font-mono text-xs",
                        changedCells.has(`${item.id}-rate-MDF`) && "border-yellow-300 bg-yellow-50"
                      )}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={item.rates.MR || 0}
                      onChange={(e) => updateRate(item.id, "MR", parseFloat(e.target.value))}
                      className={cn(
                        "w-20 mx-auto text-center font-mono text-xs font-bold",
                        changedCells.has(`${item.id}-rate-MR`) && "border-yellow-300 bg-yellow-50"
                      )}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={item.rates.BWR_303 || 0}
                      onChange={(e) => updateRate(item.id, "BWR_303", parseFloat(e.target.value))}
                      className={cn(
                        "w-20 mx-auto text-center font-mono text-xs",
                        changedCells.has(`${item.id}-rate-BWR_303`) &&
                          "border-yellow-300 bg-yellow-50"
                      )}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={item.rates.BWP_710 || 0}
                      onChange={(e) => updateRate(item.id, "BWP_710", parseFloat(e.target.value))}
                      className={cn(
                        "w-20 mx-auto text-center font-mono text-xs",
                        changedCells.has(`${item.id}-rate-BWP_710`) &&
                          "border-yellow-300 bg-yellow-50"
                      )}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={item.rates.BWP_CENTURY || 0}
                      onChange={(e) =>
                        updateRate(item.id, "BWP_CENTURY", parseFloat(e.target.value))
                      }
                      className={cn(
                        "w-20 mx-auto text-center font-mono text-xs",
                        changedCells.has(`${item.id}-rate-BWP_CENTURY`) &&
                          "border-yellow-300 bg-yellow-50"
                      )}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={item.rates.FIXED || 0}
                      onChange={(e) => updateRate(item.id, "FIXED", parseFloat(e.target.value))}
                      className={cn(
                        "w-20 mx-auto text-center font-mono text-xs italic",
                        changedCells.has(`${item.id}-rate-FIXED`) &&
                          "border-yellow-300 bg-yellow-50 font-bold"
                      )}
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      value={item.profitAmount || 0}
                      onChange={(e) =>
                        updateItem(item.id, { profitAmount: parseFloat(e.target.value) || 0 })
                      }
                      className={cn(
                        "w-20 mx-auto text-center font-mono text-xs font-bold text-emerald-600",
                        changedCells.has(`${item.id}-profitAmount`) &&
                          "border-yellow-300 bg-yellow-50"
                      )}
                    />
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => deleteItem(item.id)}
                      className="text-red-500 bg-red-50 hover:bg-red-100 hover:text-red-600 transition-all rounded-full w-8 h-8 flex items-center justify-center mx-auto shadow-sm"
                    >
                      <Trash className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredList.length === 0 && (
                <TableRow>
                  <TableCell colSpan={11} className="p-24 text-center">
                    <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">
                      No items found matching your query
                    </p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[100] animate-in slide-in-from-bottom-8">
          <Button
            onClick={addItem}
            className="h-14 px-8 rounded-full bg-zinc-900 shadow-[0_8px_30px_rgb(0,0,0,0.12)] text-white font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all flex items-center gap-3"
          >
            <Plus className="w-5 h-5" />
            Append Blank Row
          </Button>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <DialogContent className="max-w-md bg-white border border-slate-100 shadow-2xl rounded-3xl p-6">
          <DialogHeader className="mb-4">
            <DialogTitle className="text-xl font-black text-zinc-900">Remove Entry</DialogTitle>
            <DialogDescription className="text-sm font-medium text-slate-500 mt-2">
              Are you sure? This item will be entirely removed from future estimations and options.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0 mt-4">
            <Button
              variant="ghost"
              onClick={() => setItemToDelete(null)}
              className="rounded-full font-bold uppercase tracking-widest text-[10px] text-slate-500 hover:text-zinc-900 hover:bg-slate-50"
            >
              Cancel
            </Button>
            <Button
              onClick={confirmDelete}
              className="rounded-full bg-red-500 hover:bg-red-600 text-white font-bold uppercase tracking-widest text-[10px] shadow-sm ml-2"
            >
              Confirm Removal
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto bg-white border border-slate-100 shadow-2xl rounded-[32px] p-8">
          <DialogHeader className="mb-6">
            <DialogTitle className="text-2xl font-black text-zinc-900">
              Version History & Backups
            </DialogTitle>
            <DialogDescription className="text-sm font-medium text-slate-500 mt-2">
              Restore past pricing snapshots or view changes over time to keep your data safe.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {history.length === 0 && (
              <div className="col-span-full">
                <EmptyTable label="Archived Versions" onAction={() => setIsHistoryOpen(false)} />
              </div>
            )}
            {history.map((version, idx) => (
              <Card key={version.SK} className="group">
                <CardContent>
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
                      <CardHeader className="p-0 mb-8">
                        <CardDescription>Atelier Flux</CardDescription>
                        <CardTitle className="mt-2 text-white">Activity Stream</CardTitle>
                      </CardHeader>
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
                          Saved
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
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </PageContainer>
  );
}
