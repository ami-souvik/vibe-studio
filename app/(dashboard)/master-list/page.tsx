"use client";

import { useEffect, useState } from "react";
import { PriceListItem } from "@/lib/prices";
import {
  Card,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  CardContent,
} from "@/components/ui/core";
import { Button, PageLayout } from "shared";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Plus, Trash, CheckCircle2, History, RotateCcw, Eye, Edit2, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { EmptyTable } from "@/components/layout/empty-table";
import { Skeleton } from "@/components/ui/skeleton";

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
    Object.keys(updates).forEach((key) => newCells.add(`${id}-${key}`));
    setChangedCells(newCells);
  };

  const updateRate = (id: string, material: string, rate: number) => {
    setPriceList(
      priceList.map((item) =>
        item.id !== id ? item : { ...item, rates: { ...item.rates, [material]: rate } }
      )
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

  const deleteItem = (id: string) => setItemToDelete(id);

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
        setMessage("Master price list saved and versioned.");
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
    if (!confirm("Permanently delete this version?")) return;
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
      <div className="p-4 md:p-6 space-y-3">
        <Skeleton className="h-10 w-64" />
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-xl" />
        ))}
      </div>
    );
  }

  const filteredList = priceList.filter(
    (item) =>
      item.item.toLowerCase().includes(searchQuery.toLowerCase()) || item.slNo.includes(searchQuery)
  );

  return (
    <PageLayout
      title="Master Price List"
      description="Manage core material rates and item pricing."
      actions={
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setIsHistoryOpen(true)}>
            <History className="size-4" /> History
          </Button>
          <Button size="sm" onClick={saveList} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Prices"}
          </Button>
        </div>
      }
    >
      {/* Version preview dialog */}
      <Dialog open={!!previewVersion} onOpenChange={(open) => !open && setPreviewVersion(null)}>
        <DialogContent className="max-w-5xl h-[85vh] p-0 flex flex-col overflow-hidden">
          <DialogHeader className="p-6 border-b border-slate-100 shrink-0">
            <DialogTitle>Version Preview</DialogTitle>
            <DialogDescription>Point-in-time snapshot — read only</DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-auto">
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
                  <TableHead className="text-center text-green-600">Profit (₹)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {previewVersion?.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-xs text-slate-400">{item.slNo}</TableCell>
                    <TableCell className="font-medium text-zinc-800">{item.item}</TableCell>
                    <TableCell className="text-center font-mono text-sm text-slate-600">
                      {item.rates.MDF}
                    </TableCell>
                    <TableCell className="text-center font-mono text-sm text-slate-600">
                      {item.rates.MR}
                    </TableCell>
                    <TableCell className="text-center font-mono text-sm text-slate-600">
                      {item.rates.BWR_303}
                    </TableCell>
                    <TableCell className="text-center font-mono text-sm text-slate-600">
                      {item.rates.BWP_710}
                    </TableCell>
                    <TableCell className="text-center font-mono text-sm text-slate-600">
                      {item.rates.BWP_CENTURY}
                    </TableCell>
                    <TableCell className="text-center font-mono text-sm text-slate-400 italic">
                      {item.rates.FIXED || "—"}
                    </TableCell>
                    <TableCell className="text-center font-mono text-sm text-green-600 font-semibold">
                      {item.profitAmount || "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <DialogFooter className="p-4 border-t border-slate-100 shrink-0">
            <Button variant="outline" onClick={() => setPreviewVersion(null)}>
              Close
            </Button>
            <Button
              onClick={() => {
                if (previewVersion) restoreVersion(previewVersion);
                setPreviewVersion(null);
              }}
            >
              Restore This Version
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Toast message */}
      {message && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[110] bg-zinc-900 text-white px-6 py-4 rounded-2xl flex items-center gap-4 shadow-2xl animate-in slide-in-from-bottom-8">
          <CheckCircle2 className="w-5 h-5 text-green-400" />
          <p className="text-sm font-medium">{message}</p>
          <button onClick={() => setMessage("")} className="ml-4 hover:opacity-70">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="space-y-4 mt-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search items..."
            className="pl-10"
          />
        </div>

        <div className="overflow-x-auto">
          <Table className="min-w-[1200px]">
            <TableHeader>
              <tr>
                <TableHead className="text-center w-20">SL</TableHead>
                <TableHead>Item Name</TableHead>
                <TableHead className="w-32">Type</TableHead>
                <TableHead className="text-center">MDF</TableHead>
                <TableHead className="text-center">MR</TableHead>
                <TableHead className="text-center">BWR 303</TableHead>
                <TableHead className="text-center">BWP 710</TableHead>
                <TableHead className="text-center">Century</TableHead>
                <TableHead className="text-center">Fixed</TableHead>
                <TableHead className="w-24 text-center text-green-600">Profit (₹)</TableHead>
                <TableHead className="w-20" />
              </tr>
            </TableHeader>
            <TableBody>
              {filteredList.map((item) => (
                <TableRow
                  key={item.id}
                  className={cn(
                    addedRows.has(item.id) && "bg-green-200/20 hover:bg-green-200/30",
                    !addedRows.has(item.id) &&
                      changedRows.has(item.id) &&
                      "bg-yellow-50/60 hover:bg-yellow-50"
                  )}
                >
                  <TableCell className="relative">
                    {changedRows.has(item.id) && (
                      <div
                        className={cn(
                          "absolute left-0 top-3 bottom-3 w-1 rounded-r-full",
                          addedRows.has(item.id) ? "bg-green-500" : "bg-yellow-400"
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
                        "font-medium border-none p-0 focus-visible:ring-0 bg-transparent",
                        changedCells.has(`${item.id}-item`) &&
                          "text-yellow-700 bg-yellow-50 px-2 -ml-2 rounded-lg"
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
                          "h-8 py-0 px-2 rounded-lg text-[10px] font-semibold uppercase",
                          changedCells.has(`${item.id}-type`) && "border-yellow-400 bg-yellow-50"
                        )}
                      >
                        <SelectValue placeholder="Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PER_SQFT">Per Sqft</SelectItem>
                        <SelectItem value="PER_PC">Per Pc</SelectItem>
                        <SelectItem value="FIXED">Fixed</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  {(["MDF", "MR", "BWR_303", "BWP_710", "BWP_CENTURY", "FIXED"] as const).map(
                    (mat) => (
                      <TableCell key={mat}>
                        <Input
                          type="number"
                          value={item.rates[mat] || 0}
                          onChange={(e) => updateRate(item.id, mat, parseFloat(e.target.value))}
                          className={cn(
                            "w-20 mx-auto text-center font-mono text-xs",
                            changedCells.has(`${item.id}-rate-${mat}`) &&
                              "border-yellow-300 bg-yellow-50"
                          )}
                        />
                      </TableCell>
                    )
                  )}
                  <TableCell>
                    <Input
                      type="number"
                      value={item.profitAmount || 0}
                      onChange={(e) =>
                        updateItem(item.id, { profitAmount: parseFloat(e.target.value) || 0 })
                      }
                      className={cn(
                        "w-20 mx-auto text-center font-mono text-xs font-semibold text-green-600",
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
                      className="text-red-500 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredList.length === 0 && (
                <TableRow>
                  <TableCell colSpan={11} className="py-20 text-center text-slate-400 text-sm">
                    No items match your search.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Floating add button */}
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100]">
          <Button onClick={addItem} className="h-12 px-8">
            <Plus className="w-4 h-4" />
            Add Row
          </Button>
        </div>
      </div>

      {/* Delete confirmation dialog */}
      <Dialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Remove Item</DialogTitle>
            <DialogDescription className="mt-1">
              This item will be removed from future estimations. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 mt-2">
            <Button variant="outline" onClick={() => setItemToDelete(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Version history dialog */}
      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader className="mb-4">
            <DialogTitle>Version History</DialogTitle>
            <DialogDescription>
              Restore past pricing snapshots to roll back changes.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {history.length === 0 && (
              <div className="col-span-full">
                <EmptyTable label="Saved Versions" onAction={() => setIsHistoryOpen(false)} />
              </div>
            )}
            {history.map((version, idx) => (
              <Card key={version.SK}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-semibold text-zinc-800">
                          {version.versionName || `Snapshot ${history.length - idx}`}
                        </h4>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => renameVersion(version.SK, version.versionName)}
                          className="text-slate-400 hover:text-zinc-700"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                        {version.SK.split("#")[1].slice(0, 12)}
                      </p>
                    </div>
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
                      <History className="w-4 h-4 text-slate-500" />
                    </div>
                  </div>

                  <div className="flex gap-4 border-y border-slate-100 py-3 mb-3">
                    <div>
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                        Saved by
                      </p>
                      <p className="text-xs font-medium text-zinc-700 mt-0.5">
                        {version.updatedBy || "Admin"}
                      </p>
                    </div>
                    <div className="border-l border-slate-100 pl-4">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                        Date
                      </p>
                      <p className="text-xs font-medium text-zinc-700 mt-0.5">
                        {new Date(version.updatedAt).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="border-l border-slate-100 pl-4">
                      <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                        Items
                      </p>
                      <p className="text-xs font-medium text-zinc-700 mt-0.5">
                        {version.data?.length || 0}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setPreviewVersion(version.data)}
                    >
                      <Eye className="size-3.5" /> Preview
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => restoreVersion(version.data)}
                    >
                      <RotateCcw className="size-3.5" /> Restore
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => deleteVersion(version.SK)}
                      className="text-slate-400 hover:text-red-500"
                    >
                      <Trash className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </PageLayout>
  );
}
