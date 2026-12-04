"use client";

import { useEffect, useState } from "react";
import {
  PriceListItem,
  WORK_CATEGORIES,
  UNIT_LABELS,
  MATERIAL_GRADES,
  MaterialGrade,
  WorkCategory,
  UnitType,
} from "@/lib/prices";
import { QuotationMaterialDetail, QuotationWarrantyDetail } from "@/types";
import {
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/core";
import { Button, PageLayout } from "@polaris-frame/ui";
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
  CheckCircle2,
  History,
  RotateCcw,
  Eye,
  Edit2,
  X,
  Gift,
  Upload,
} from "lucide-react";
import { ImportDialog } from "@/components/master-list/import-dialog";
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

const CARPENTRY_CATS: WorkCategory[] = ["CARPENTRY", "MODULAR_KITCHEN"];

export default function MasterListPage() {
  const [priceList, setPriceList] = useState<PriceListItem[]>([]);
  const [history, setHistory] = useState<PriceListHistory[]>([]);
  const [orgConfig, setOrgConfig] = useState<Record<string, unknown> | null>(null);
  const [materialDetails, setMaterialDetails] = useState<QuotationMaterialDetail[]>([]);
  const [warrantyDetails, setWarrantyDetails] = useState<QuotationWarrantyDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [previewVersion, setPreviewVersion] = useState<PriceListItem[] | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<WorkCategory | "ALL">("ALL");
  const [changedRows, setChangedRows] = useState<Set<string>>(new Set());
  const [addedRows, setAddedRows] = useState<Set<string>>(new Set());
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importType, setImportType] = useState<"prices" | "materials" | "warranties">("prices");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    const [pricesRes, historyRes, orgRes] = await Promise.all([
      fetch("/api/prices").then((r) => r.json()),
      fetch("/api/prices?mode=history").then((r) => r.json()),
      fetch("/api/organization").then((r) => r.json()),
    ]);
    setPriceList(pricesRes);
    setHistory(historyRes);
    setOrgConfig(orgRes);
    setMaterialDetails(orgRes.masterMaterialDetails || []);
    setWarrantyDetails(orgRes.masterWarrantyDetails || []);
    setChangedRows(new Set());
    setAddedRows(new Set());
    setIsLoading(false);
  };

  const updateItem = (id: string, updates: Partial<PriceListItem>) => {
    setPriceList((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
    setChangedRows((prev) => new Set(prev).add(id));
  };

  const updateMaterialRate = (id: string, grade: MaterialGrade, rate: number) => {
    setPriceList((prev) =>
      prev.map((item) =>
        item.id !== id ? item : { ...item, materialRates: { ...item.materialRates, [grade]: rate } }
      )
    );
    setChangedRows((prev) => new Set(prev).add(id));
  };

  const addItem = () => {
    const cat = activeCategory === "ALL" ? "CARPENTRY" : activeCategory;
    const isCarpentry = CARPENTRY_CATS.includes(cat as WorkCategory);
    const newItem: PriceListItem = {
      id: Math.random().toString(36).substr(2, 9),
      slNo: (priceList.length + 1).toString().padStart(2, "0"),
      category: cat as WorkCategory,
      item: "NEW ITEM",
      unit: isCarpentry ? "SQ_FT" : "PER_PC",
      ...(isCarpentry
        ? { materialRates: { MDF: 0, MR_PLY: 0, BWR_303: 0, BWP_710: 0, BWP_CENTURY: 0 } }
        : { baseRate: 0 }),
      profitMargin: 15,
    };
    setPriceList((prev) => [newItem, ...prev]);
    setChangedRows((prev) => new Set(prev).add(newItem.id));
    setAddedRows((prev) => new Set(prev).add(newItem.id));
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
      const orgRes = await fetch("/api/organization", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(orgConfig || {}),
          masterMaterialDetails: materialDetails,
          masterWarrantyDetails: warrantyDetails,
        }),
      });
      if (res.ok && orgRes.ok) {
        setMessage("Master list and details saved.");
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

  const handleImport = (items: unknown[], mode: "replace" | "merge") => {
    if (importType === "prices") {
      const typedItems = items as PriceListItem[];
      if (mode === "replace") {
        setPriceList(typedItems);
        setChangedRows(new Set(typedItems.map((i) => i.id)));
        setAddedRows(new Set(typedItems.map((i) => i.id)));
      } else {
        setPriceList((prev) => {
          const merged = [...prev];
          for (const incoming of typedItems) {
            const existingIdx = merged.findIndex(
              (e) => e.item.toLowerCase() === incoming.item.toLowerCase()
            );
            if (existingIdx >= 0) {
              merged[existingIdx] = { ...incoming, id: merged[existingIdx].id };
              setChangedRows((prev2) => new Set(prev2).add(merged[existingIdx].id));
            } else {
              merged.push(incoming);
              setAddedRows((prev2) => new Set(prev2).add(incoming.id));
              setChangedRows((prev2) => new Set(prev2).add(incoming.id));
            }
          }
          return merged;
        });
      }
    } else if (importType === "materials") {
      const typedItems = items as QuotationMaterialDetail[];
      if (mode === "replace") {
        setMaterialDetails(typedItems);
      } else {
        setMaterialDetails((prev) => [...prev, ...typedItems]);
      }
    } else if (importType === "warranties") {
      const typedItems = items as QuotationWarrantyDetail[];
      if (mode === "replace") {
        setWarrantyDetails(typedItems);
      } else {
        setWarrantyDetails((prev) => [...prev, ...typedItems]);
      }
    }
    setMessage(`${items.length} items imported. Review and save to persist.`);
  };

  const restoreVersion = (versionData: PriceListItem[]) => {
    if (!confirm("Overwrite current list with this version?")) return;
    setPriceList(versionData);
    setIsHistoryOpen(false);
    setPreviewVersion(null);
    setMessage("Version loaded. Save to apply.");
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-3">
        <Skeleton className="h-10 w-64 bg-[#1A1D2B]" />
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full bg-[#1A1D2B]" />
        ))}
      </div>
    );
  }

  const filtered = priceList.filter((item) => {
    const matchesSearch =
      item.item.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.slNo.includes(searchQuery) ||
      (item.description || "").toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = activeCategory === "ALL" || item.category === activeCategory;
    return matchesSearch && matchesCat;
  });

  const showMaterialCols =
    activeCategory === "ALL" || CARPENTRY_CATS.includes(activeCategory as WorkCategory);

  return (
    <PageLayout
      title="Master Price List"
      description="Central BOQ catalog — rates auto-populate quotations."
      actions={
        <div className="flex gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setImportType("prices");
              setImportDialogOpen(true);
            }}
            className="border-[#2A2D3E] text-[#9498B8] hover:text-[#F0F2FA] transition-colors h-9"
          >
            <Upload className="size-4" /> Import Prices
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsHistoryOpen(true)}
            className="border-[#2A2D3E] text-[#9498B8] hover:text-[#F0F2FA]"
          >
            <History className="size-4" /> History
          </Button>
          <Button
            size="sm"
            onClick={saveList}
            disabled={isSaving}
            className="bg-[#F05722] text-white font-black uppercase tracking-[0.1em]"
          >
            {isSaving ? "Saving…" : "Save All"}
          </Button>
        </div>
      }
    >
      {/* Toast */}
      {message && (
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[110] bg-[#1A1D2B] border border-[#2A2D3E] text-[#F0F2FA] px-6 py-4 rounded-xl flex items-center gap-4 shadow-2xl animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
          <p className="text-sm font-medium">{message}</p>
          <button
            onClick={() => setMessage("")}
            className="ml-2 text-[#5C6080] hover:text-[#F0F2FA]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="space-y-4 mt-4">
        {/* Search + category tabs */}
        <div className="flex flex-col gap-3">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5C6080]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items…"
              className="pl-10 border-[#363A52] bg-[#212436]/30 focus:border-[#F05722]"
            />
          </div>

          {/* Category tabs */}
          <div className="flex gap-1 flex-wrap">
            <button
              onClick={() => setActiveCategory("ALL")}
              className={cn(
                "px-3 py-1.5 text-[10px] font-black uppercase tracking-widest transition-colors rounded",
                activeCategory === "ALL"
                  ? "bg-[#F05722] text-white"
                  : "bg-[#1A1D2B] text-[#9498B8] hover:text-[#F0F2FA] border border-[#2A2D3E]"
              )}
            >
              All ({priceList.length})
            </button>
            {WORK_CATEGORIES.map((cat) => {
              const count = priceList.filter((i) => i.category === cat.value).length;
              if (count === 0) return null;
              return (
                <button
                  key={cat.value}
                  onClick={() => setActiveCategory(cat.value)}
                  className={cn(
                    "px-3 py-1.5 text-[10px] font-black uppercase tracking-widest transition-colors rounded",
                    activeCategory === cat.value
                      ? "bg-[#F05722] text-white"
                      : "bg-[#1A1D2B] text-[#9498B8] hover:text-[#F0F2FA] border border-[#2A2D3E]"
                  )}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-xl border border-[#2A2D3E]">
          <Table className={showMaterialCols ? "min-w-[1100px]" : "min-w-[700px]"}>
            <TableHeader>
              <TableRow className="border-b border-[#2A2D3E] hover:bg-transparent">
                <TableHead className="w-14 text-center">SL</TableHead>
                <TableHead className="min-w-[200px]">Item</TableHead>
                <TableHead className="min-w-[140px] text-[10px] text-[#9498B8]">
                  Description
                </TableHead>
                <TableHead className="w-32">Category</TableHead>
                <TableHead className="w-28">Unit</TableHead>
                {showMaterialCols ? (
                  <>
                    {MATERIAL_GRADES.map((g) => (
                      <TableHead key={g.value} className="text-center w-24 text-[10px]">
                        {g.shortLabel}
                      </TableHead>
                    ))}
                  </>
                ) : (
                  <TableHead className="text-center w-28">Base Rate (₹)</TableHead>
                )}
                <TableHead className="text-center w-20 text-[10px] text-[#F05722]">
                  Margin%
                </TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => {
                const isNew = addedRows.has(item.id);
                const isChanged = changedRows.has(item.id);
                const isCarpentry = CARPENTRY_CATS.includes(item.category);

                return (
                  <TableRow
                    key={item.id}
                    className={cn(
                      "border-b border-[#2A2D3E] group",
                      isNew && "bg-green-500/5",
                      !isNew && isChanged && "bg-[#F05722]/5"
                    )}
                  >
                    {/* Dirty indicator */}
                    <TableCell className="relative text-center">
                      {isChanged && (
                        <div
                          className={cn(
                            "absolute left-0 top-2 bottom-2 w-[3px] rounded-r",
                            isNew ? "bg-green-500" : "bg-[#F05722]"
                          )}
                        />
                      )}
                      <input
                        value={item.slNo}
                        onChange={(e) => updateItem(item.id, { slNo: e.target.value })}
                        className="w-10 bg-transparent border-none text-center font-mono text-sm text-[#5C6080] focus:outline-none focus:text-[#F0F2FA]"
                      />
                    </TableCell>

                    {/* Item name */}
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {item.isComplimentary && (
                          <span title="Complimentary">
                            <Gift className="w-3 h-3 text-[#F05722] shrink-0" />
                          </span>
                        )}
                        <input
                          value={item.item}
                          onChange={(e) => updateItem(item.id, { item: e.target.value })}
                          className="w-full bg-transparent border-none text-sm font-bold text-[#F0F2FA] focus:outline-none focus:border-b focus:border-[#F05722] placeholder:text-[#5C6080]"
                        />
                      </div>
                    </TableCell>

                    {/* Description */}
                    <TableCell>
                      <input
                        value={item.description || ""}
                        onChange={(e) => updateItem(item.id, { description: e.target.value })}
                        placeholder="Add spec notes…"
                        className="w-full bg-transparent border-none text-sm text-[#9498B8] focus:outline-none focus:text-[#F0F2FA] placeholder:text-[#363A52]"
                      />
                    </TableCell>

                    {/* Category */}
                    <TableCell>
                      <Select
                        value={item.category}
                        onValueChange={(val) =>
                          updateItem(item.id, { category: val as WorkCategory })
                        }
                      >
                        <SelectTrigger className="h-7 px-2 text-[10px] font-bold uppercase border-[#363A52] bg-[#212436]/30">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {WORK_CATEGORIES.map((c) => (
                            <SelectItem key={c.value} value={c.value}>
                              {c.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>

                    {/* Unit */}
                    <TableCell>
                      <Select
                        value={item.unit}
                        onValueChange={(val) => updateItem(item.id, { unit: val as UnitType })}
                      >
                        <SelectTrigger className="h-7 px-2 text-[10px] font-bold border-[#363A52] bg-[#212436]/30">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(UNIT_LABELS).map(([val, label]) => (
                            <SelectItem key={val} value={val}>
                              {label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>

                    {/* Rates */}
                    {showMaterialCols ? (
                      isCarpentry ? (
                        MATERIAL_GRADES.map((g) => (
                          <TableCell key={g.value} className="text-center">
                            <input
                              type="number"
                              value={item.materialRates?.[g.value] ?? ""}
                              onChange={(e) =>
                                updateMaterialRate(
                                  item.id,
                                  g.value,
                                  parseFloat(e.target.value) || 0
                                )
                              }
                              className="w-20 bg-transparent border-none text-center font-mono text-sm text-[#F0F2FA] focus:outline-none focus:border-b focus:border-[#F05722]"
                              placeholder="—"
                            />
                          </TableCell>
                        ))
                      ) : (
                        <>
                          <TableCell colSpan={MATERIAL_GRADES.length} className="text-center">
                            <div className="flex items-center justify-center gap-2">
                              <span className="text-[9px] text-[#5C6080] uppercase tracking-widest">
                                Base Rate
                              </span>
                              <input
                                type="number"
                                value={item.baseRate ?? ""}
                                onChange={(e) =>
                                  updateItem(item.id, {
                                    baseRate: parseFloat(e.target.value) || 0,
                                  })
                                }
                                className="w-24 bg-transparent border-none text-center font-mono text-sm text-[#F0F2FA] focus:outline-none focus:border-b focus:border-[#F05722]"
                                placeholder="0"
                              />
                            </div>
                          </TableCell>
                        </>
                      )
                    ) : (
                      <TableCell className="text-center">
                        <input
                          type="number"
                          value={item.baseRate ?? ""}
                          onChange={(e) =>
                            updateItem(item.id, { baseRate: parseFloat(e.target.value) || 0 })
                          }
                          className="w-24 mx-auto bg-transparent border-none text-center font-mono text-sm text-[#F0F2FA] focus:outline-none focus:border-b focus:border-[#F05722]"
                          placeholder="0"
                        />
                      </TableCell>
                    )}

                    {/* Profit margin */}
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-0.5">
                        <input
                          type="number"
                          value={item.profitMargin ?? ""}
                          onChange={(e) =>
                            updateItem(item.id, {
                              profitMargin: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-12 bg-transparent border-none text-center font-mono text-sm text-[#F05722] font-bold focus:outline-none"
                          placeholder="0"
                        />
                        <span className="text-[10px] text-[#5C6080]">%</span>
                      </div>
                    </TableCell>

                    {/* Delete */}
                    <TableCell>
                      <button
                        onClick={() => setItemToDelete(item.id)}
                        className="w-7 h-7 flex items-center justify-center text-[#363A52] hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}

              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={20} className="py-16 text-center text-[#5C6080] text-sm">
                    {searchQuery
                      ? `No items match "${searchQuery}"`
                      : "No items in this category yet."}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Add row FAB */}
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[100]">
          <button
            onClick={addItem}
            className="flex items-center gap-2 h-11 px-6 bg-[#1A1D2B] border border-[#2A2D3E] hover:border-[#F05722] text-[#F0F2FA] font-black uppercase tracking-[0.12em] text-[11px] rounded-full shadow-xl transition-all hover:shadow-[0_0_20px_rgba(240,87,34,0.2)]"
          >
            <Plus className="w-4 h-4 text-[#F05722]" />
            Add Master Item
          </button>
        </div>

        {/* Master Material Details Section */}
        <div className="mt-16">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[13px] font-black uppercase tracking-[0.2em] text-[#F0F2FA]">
              Master Material Details
            </h3>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setImportType("materials");
                  setImportDialogOpen(true);
                }}
                className="border-[#2A2D3E] text-[#9498B8] hover:text-[#F0F2FA] text-[10px] font-black uppercase tracking-widest h-8"
              >
                <Upload className="w-3.5 h-3.5 mr-1" /> Import
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setMaterialDetails([
                    ...materialDetails,
                    { id: crypto.randomUUID(), material: "", quality: "", company: "" },
                  ]);
                }}
                className="border-[#2A2D3E] text-[#9498B8] hover:text-[#F0F2FA] text-[10px] font-black uppercase tracking-widest h-8"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Material Detail
              </Button>
            </div>
          </div>
          <div className="overflow-x-auto rounded-xl border border-[#2A2D3E]">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-[#2A2D3E] hover:bg-transparent">
                  <TableHead className="w-14 text-center">SL</TableHead>
                  <TableHead>MATERIAL</TableHead>
                  <TableHead>QUALITY</TableHead>
                  <TableHead>COMPANY</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {materialDetails.map((detail, idx) => (
                  <TableRow key={detail.id} className="border-b border-[#2A2D3E] group">
                    <TableCell className="text-center font-mono text-sm text-[#5C6080]">
                      {idx + 1}
                    </TableCell>
                    <TableCell>
                      <input
                        value={detail.material}
                        onChange={(e) =>
                          setMaterialDetails(
                            materialDetails.map((d) =>
                              d.id === detail.id ? { ...d, material: e.target.value } : d
                            )
                          )
                        }
                        className="w-full bg-transparent border-none text-sm font-bold text-[#F0F2FA] focus:outline-none placeholder:text-[#5C6080]"
                        placeholder="e.g. Laminates"
                      />
                    </TableCell>
                    <TableCell>
                      <input
                        value={detail.quality}
                        onChange={(e) =>
                          setMaterialDetails(
                            materialDetails.map((d) =>
                              d.id === detail.id ? { ...d, quality: e.target.value } : d
                            )
                          )
                        }
                        className="w-full bg-transparent border-none text-sm text-[#F0F2FA] focus:outline-none placeholder:text-[#5C6080]"
                        placeholder="e.g. 1mm inner side..."
                      />
                    </TableCell>
                    <TableCell>
                      <input
                        value={detail.company}
                        onChange={(e) =>
                          setMaterialDetails(
                            materialDetails.map((d) =>
                              d.id === detail.id ? { ...d, company: e.target.value } : d
                            )
                          )
                        }
                        className="w-full bg-transparent border-none text-sm text-[#F0F2FA] focus:outline-none placeholder:text-[#5C6080]"
                        placeholder="e.g. Greenlam/Merino"
                      />
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() =>
                          setMaterialDetails(materialDetails.filter((d) => d.id !== detail.id))
                        }
                        className="w-7 h-7 flex items-center justify-center text-[#363A52] hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
                {materialDetails.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-[#5C6080] text-sm">
                      No material details added.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Master Warranty Details Section */}
        <div className="mt-12 mb-20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[13px] font-black uppercase tracking-[0.2em] text-[#F0F2FA]">
              Master Warranty Details
            </h3>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setImportType("warranties");
                  setImportDialogOpen(true);
                }}
                className="border-[#2A2D3E] text-[#9498B8] hover:text-[#F0F2FA] text-[10px] font-black uppercase tracking-widest h-8"
              >
                <Upload className="w-3.5 h-3.5 mr-1" /> Import
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setWarrantyDetails([
                    ...warrantyDetails,
                    { id: crypto.randomUUID(), material: "", warrantyPeriod: "", condition: "" },
                  ]);
                }}
                className="border-[#2A2D3E] text-[#9498B8] hover:text-[#F0F2FA] text-[10px] font-black uppercase tracking-widest h-8"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Warranty Detail
              </Button>
            </div>
          </div>
          <div className="overflow-x-auto rounded-xl border border-[#2A2D3E]">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-[#2A2D3E] hover:bg-transparent">
                  <TableHead className="w-14 text-center">SL</TableHead>
                  <TableHead>MATERIAL</TableHead>
                  <TableHead>WARRANTY PERIOD</TableHead>
                  <TableHead>CONDITION</TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {warrantyDetails.map((detail, idx) => (
                  <TableRow key={detail.id} className="border-b border-[#2A2D3E] group">
                    <TableCell className="text-center font-mono text-sm text-[#5C6080]">
                      {idx + 1}
                    </TableCell>
                    <TableCell>
                      <input
                        value={detail.material}
                        onChange={(e) =>
                          setWarrantyDetails(
                            warrantyDetails.map((d) =>
                              d.id === detail.id ? { ...d, material: e.target.value } : d
                            )
                          )
                        }
                        className="w-full bg-transparent border-none text-sm font-bold text-[#F0F2FA] focus:outline-none placeholder:text-[#5C6080]"
                        placeholder="e.g. Kitchen Cabinets"
                      />
                    </TableCell>
                    <TableCell>
                      <input
                        value={detail.warrantyPeriod}
                        onChange={(e) =>
                          setWarrantyDetails(
                            warrantyDetails.map((d) =>
                              d.id === detail.id ? { ...d, warrantyPeriod: e.target.value } : d
                            )
                          )
                        }
                        className="w-full bg-transparent border-none text-sm text-[#F0F2FA] focus:outline-none placeholder:text-[#5C6080]"
                        placeholder="e.g. 10 years"
                      />
                    </TableCell>
                    <TableCell>
                      <input
                        value={detail.condition}
                        onChange={(e) =>
                          setWarrantyDetails(
                            warrantyDetails.map((d) =>
                              d.id === detail.id ? { ...d, condition: e.target.value } : d
                            )
                          )
                        }
                        className="w-full bg-transparent border-none text-sm text-[#F0F2FA] focus:outline-none placeholder:text-[#5C6080]"
                        placeholder="e.g. Manufacturing defect only"
                      />
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() =>
                          setWarrantyDetails(warrantyDetails.filter((d) => d.id !== detail.id))
                        }
                        className="w-7 h-7 flex items-center justify-center text-[#363A52] hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash className="w-3.5 h-3.5" />
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
                {warrantyDetails.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="py-8 text-center text-[#5C6080] text-sm">
                      No warranty details added.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      {/* Delete confirmation */}
      <Dialog open={!!itemToDelete} onOpenChange={(open) => !open && setItemToDelete(null)}>
        <DialogContent className="max-w-md bg-background border border-[#2A2D3E] rounded-none p-0 overflow-hidden">
          <DialogHeader className="px-6 py-5 bg-[#1A1D2B] border-b border-[#2A2D3E] border-l-[3px] border-l-red-500">
            <DialogTitle className="text-xl font-black tracking-[-0.02em] text-[#F0F2FA]">
              Remove Item
            </DialogTitle>
            <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-1">
              This item will be removed from future quotations.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="px-6 py-5 flex gap-3 justify-end">
            <Button
              variant="ghost"
              onClick={() => setItemToDelete(null)}
              className="text-[#9498B8]"
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (itemToDelete) {
                  setPriceList((prev) => prev.filter((i) => i.id !== itemToDelete));
                  setItemToDelete(null);
                }
              }}
              className="bg-red-500 text-white font-black uppercase tracking-[0.1em]"
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Version history */}
      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="max-w-2xl bg-background border border-[#2A2D3E] rounded-none p-0 overflow-hidden max-h-[80vh] flex flex-col">
          <DialogHeader className="px-6 py-5 bg-[#1A1D2B] border-b border-[#2A2D3E] border-l-[3px] border-l-[#F05722] shrink-0">
            <DialogTitle className="text-xl font-black tracking-[-0.02em] text-[#F0F2FA]">
              Version History
            </DialogTitle>
            <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-1">
              Restore past pricing snapshots at any time.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-3">
            {history.length === 0 && (
              <EmptyTable label="Saved Versions" onAction={() => setIsHistoryOpen(false)} />
            )}
            {history.map((version, idx) => (
              <div
                key={version.SK}
                className="flex items-center gap-4 p-4 bg-[#1A1D2B] border border-[#2A2D3E] rounded-xl"
              >
                <div className="w-10 h-10 rounded-full bg-[#212436] border border-[#363A52] flex items-center justify-center shrink-0">
                  <History className="w-4 h-4 text-[#9498B8]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-black text-[#F0F2FA]">
                      {version.versionName || `Snapshot ${history.length - idx}`}
                    </p>
                    <button
                      onClick={() => renameVersion(version.SK, version.versionName)}
                      className="text-[#5C6080] hover:text-[#F0F2FA] transition-colors"
                    >
                      <Edit2 className="w-3 h-3" />
                    </button>
                  </div>
                  <p className="text-[10px] text-[#5C6080] font-bold mt-0.5">
                    {new Date(version.updatedAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    · {version.updatedBy || "Admin"} · {version.data?.length || 0} items
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={() => setPreviewVersion(version.data)}
                    className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#9498B8] hover:text-[#F0F2FA] transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                  <button
                    onClick={() => restoreVersion(version.data)}
                    className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[#F05722] hover:opacity-70 transition-opacity"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Restore
                  </button>
                  <button
                    onClick={() => deleteVersion(version.SK)}
                    className="text-[#363A52] hover:text-red-400 transition-colors"
                  >
                    <Trash className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Version preview */}
      <Dialog open={!!previewVersion} onOpenChange={(open) => !open && setPreviewVersion(null)}>
        <DialogContent className="max-w-5xl bg-background border border-[#2A2D3E] rounded-none p-0 overflow-hidden flex flex-col h-[85vh]">
          <DialogHeader className="px-6 py-5 bg-[#1A1D2B] border-b border-[#2A2D3E] border-l-[3px] border-l-[#F05722] shrink-0">
            <DialogTitle className="text-xl font-black tracking-[-0.02em] text-[#F0F2FA]">
              Version Preview
            </DialogTitle>
            <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-1">
              Read-only snapshot
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-[#2A2D3E]">
                  <TableHead className="w-16">SL</TableHead>
                  <TableHead>Item</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead className="text-center">MDF</TableHead>
                  <TableHead className="text-center">MR Ply</TableHead>
                  <TableHead className="text-center">BWR 303</TableHead>
                  <TableHead className="text-center">BWP 710</TableHead>
                  <TableHead className="text-center">Century</TableHead>
                  <TableHead className="text-center">Base Rate</TableHead>
                  <TableHead className="text-center text-[#F05722]">Margin%</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {previewVersion?.map((item) => (
                  <TableRow key={item.id} className="border-b border-[#2A2D3E]">
                    <TableCell className="font-mono text-sm text-[#5C6080]">{item.slNo}</TableCell>
                    <TableCell className="font-bold text-[#F0F2FA] text-sm">{item.item}</TableCell>
                    <TableCell className="text-[10px] text-[#9498B8] uppercase tracking-widest">
                      {item.category}
                    </TableCell>
                    <TableCell className="text-[10px] text-[#9498B8]">
                      {UNIT_LABELS[item.unit as keyof typeof UNIT_LABELS] || item.unit}
                    </TableCell>
                    {(
                      ["MDF", "MR_PLY", "BWR_303", "BWP_710", "BWP_CENTURY"] as MaterialGrade[]
                    ).map((g) => (
                      <TableCell key={g} className="text-center font-mono text-sm text-[#9498B8]">
                        {item.materialRates?.[g] != null ? `₹${item.materialRates[g]}` : "—"}
                      </TableCell>
                    ))}
                    <TableCell className="text-center font-mono text-sm text-[#9498B8]">
                      {item.baseRate != null ? `₹${item.baseRate}` : "—"}
                    </TableCell>
                    <TableCell className="text-center font-mono text-sm text-[#F05722] font-bold">
                      {item.profitMargin != null ? `${item.profitMargin}%` : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <DialogFooter className="px-6 py-4 border-t border-[#2A2D3E] shrink-0 flex gap-3 justify-end">
            <Button
              variant="ghost"
              onClick={() => setPreviewVersion(null)}
              className="text-[#9498B8]"
            >
              Close
            </Button>
            <Button
              onClick={() => {
                if (previewVersion) restoreVersion(previewVersion);
              }}
              className="bg-[#F05722] text-white font-black uppercase tracking-[0.1em]"
            >
              <RotateCcw className="w-4 h-4" /> Restore This Version
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Import dialog */}
      <ImportDialog
        open={importDialogOpen}
        onOpenChange={setImportDialogOpen}
        onImport={handleImport}
        importType={importType}
      />
    </PageLayout>
  );
}
