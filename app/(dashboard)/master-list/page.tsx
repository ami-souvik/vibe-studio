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
  Button,
  DeleteConfirmModal,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Input,
  PageLayout,
  Select,
  Skeleton,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableEmpty,
  TableHead,
  TableHeader,
  TableRow,
} from "@polaris-frame/ui";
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
import { cn } from "@/lib/utils";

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
      <div className="space-y-3 p-6">
        <Skeleton className="h-10 w-64" />
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-12 w-full rounded-xl" />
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
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setImportType("prices");
              setImportDialogOpen(true);
            }}
          >
            <Upload className="h-4 w-4" /> Import Prices
          </Button>

          <Button variant="secondary" size="sm" onClick={() => setIsHistoryOpen(true)}>
            <History className="h-4 w-4" /> History
          </Button>
          <Button variant="primary" size="sm" onClick={saveList} loading={isSaving}>
            {isSaving ? "Saving…" : "Save All"}
          </Button>
        </div>
      }
    >
      {/* Toast */}
      {message && (
        <div className="fixed bottom-12 left-1/2 z-[110] flex -translate-x-1/2 items-center gap-3 rounded-xl border border-black/10 bg-[#101010] px-5 py-3 text-white shadow-2xl animate-in slide-in-from-bottom-4">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4ade80]" />
          <p className="text-sm font-medium">{message}</p>
          <button
            type="button"
            onClick={() => setMessage("")}
            className="ml-2 text-white/70 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mt-2 space-y-4">
        {/* Search + category tabs */}
        <div className="flex flex-col gap-3">
          <div className="max-w-sm">
            <Input
              prefix={<Search className="h-4 w-4" />}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items…"
            />
          </div>

          {/* Category tabs */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setActiveCategory("ALL")}
              className={cn(
                "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                activeCategory === "ALL"
                  ? "bg-[#101010] text-white"
                  : "border border-black/8 bg-[#f7f7f7] text-[#616161] hover:bg-[#efefef] hover:text-[#101010]"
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
                  type="button"
                  onClick={() => setActiveCategory(cat.value)}
                  className={cn(
                    "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                    activeCategory === cat.value
                      ? "bg-[#101010] text-white"
                      : "border border-black/8 bg-[#f7f7f7] text-[#616161] hover:bg-[#efefef] hover:text-[#101010]"
                  )}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <TableCard>
          <Table className={showMaterialCols ? "min-w-[1100px]" : "min-w-[700px]"}>
            <TableHeader>
              <TableRow>
                <TableHead align="center" className="w-14">
                  SL
                </TableHead>
                <TableHead className="min-w-[200px]">Item</TableHead>
                <TableHead className="min-w-[140px]">Description</TableHead>
                <TableHead className="w-36">Category</TableHead>
                <TableHead className="w-32">Unit</TableHead>
                {showMaterialCols ? (
                  <>
                    {MATERIAL_GRADES.map((g) => (
                      <TableHead key={g.value} align="center" className="w-24">
                        {g.shortLabel}
                      </TableHead>
                    ))}
                  </>
                ) : (
                  <TableHead align="center" className="w-28">
                    Base Rate (₹)
                  </TableHead>
                )}
                <TableHead align="center" className="w-20 text-[#0f7b4b]">
                  Margin%
                </TableHead>
                <TableHead className="w-12" />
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
                      "group",
                      isNew && "bg-emerald-50/60",
                      !isNew && isChanged && "bg-amber-50/60"
                    )}
                  >
                    {/* Dirty indicator */}
                    <TableCell align="center" className="relative">
                      {isChanged && (
                        <div
                          className={cn(
                            "absolute bottom-2 left-0 top-2 w-[3px] rounded-r",
                            isNew ? "bg-[#136835]" : "bg-[#b45309]"
                          )}
                        />
                      )}
                      <input
                        value={item.slNo}
                        onChange={(e) => updateItem(item.id, { slNo: e.target.value })}
                        className="w-10 border-none bg-transparent text-center font-mono text-xs text-[#616161] focus:text-[#101010] focus:outline-none"
                      />
                    </TableCell>

                    {/* Item name */}
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {item.isComplimentary && (
                          <span title="Complimentary">
                            <Gift className="h-3.5 w-3.5 shrink-0 text-[#0f7b4b]" />
                          </span>
                        )}
                        <input
                          value={item.item}
                          onChange={(e) => updateItem(item.id, { item: e.target.value })}
                          className="w-full border-b border-transparent bg-transparent py-0.5 text-sm font-semibold text-[#101010] placeholder:text-[#8a8a8a] focus:border-[#005bd3] focus:outline-none"
                        />
                      </div>
                    </TableCell>

                    {/* Description */}
                    <TableCell>
                      <input
                        value={item.description || ""}
                        onChange={(e) => updateItem(item.id, { description: e.target.value })}
                        placeholder="Add spec notes…"
                        className="w-full border-b border-transparent bg-transparent py-0.5 text-sm text-[#616161] placeholder:text-[#8a8a8a] focus:border-[#005bd3] focus:text-[#101010] focus:outline-none"
                      />
                    </TableCell>

                    {/* Category */}
                    <TableCell>
                      <Select
                        aria-label={`Category for ${item.item}`}
                        value={item.category}
                        onChange={(e) =>
                          updateItem(item.id, { category: e.target.value as WorkCategory })
                        }
                        className="h-8 px-2 text-xs font-medium"
                      >
                        {WORK_CATEGORIES.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </Select>
                    </TableCell>

                    {/* Unit */}
                    <TableCell>
                      <Select
                        aria-label={`Unit for ${item.item}`}
                        value={item.unit}
                        onChange={(e) => updateItem(item.id, { unit: e.target.value as UnitType })}
                        className="h-8 px-2 text-xs font-medium"
                      >
                        {Object.entries(UNIT_LABELS).map(([val, label]) => (
                          <option key={val} value={val}>
                            {label}
                          </option>
                        ))}
                      </Select>
                    </TableCell>

                    {/* Rates */}
                    {showMaterialCols ? (
                      isCarpentry ? (
                        MATERIAL_GRADES.map((g) => (
                          <TableCell key={g.value} align="center">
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
                              className="w-20 border-b border-transparent bg-transparent py-0.5 text-center font-mono text-sm text-[#101010] placeholder:text-[#8a8a8a] focus:border-[#005bd3] focus:outline-none"
                              placeholder="—"
                            />
                          </TableCell>
                        ))
                      ) : (
                        <TableCell colSpan={MATERIAL_GRADES.length} align="center">
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-[11px] font-medium uppercase tracking-wider text-[#616161]">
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
                              className="w-24 border-b border-transparent bg-transparent py-0.5 text-center font-mono text-sm text-[#101010] focus:border-[#005bd3] focus:outline-none"
                              placeholder="0"
                            />
                          </div>
                        </TableCell>
                      )
                    ) : (
                      <TableCell align="center">
                        <input
                          type="number"
                          value={item.baseRate ?? ""}
                          onChange={(e) =>
                            updateItem(item.id, { baseRate: parseFloat(e.target.value) || 0 })
                          }
                          className="mx-auto w-24 border-b border-transparent bg-transparent py-0.5 text-center font-mono text-sm text-[#101010] focus:border-[#005bd3] focus:outline-none"
                          placeholder="0"
                        />
                      </TableCell>
                    )}

                    {/* Profit margin */}
                    <TableCell align="center">
                      <div className="flex items-center justify-center gap-0.5">
                        <input
                          type="number"
                          value={item.profitMargin ?? ""}
                          onChange={(e) =>
                            updateItem(item.id, {
                              profitMargin: parseFloat(e.target.value) || 0,
                            })
                          }
                          className="w-12 border-none bg-transparent text-center font-mono text-sm font-semibold text-[#0f7b4b] focus:outline-none"
                          placeholder="0"
                        />
                        <span className="text-xs text-[#616161]">%</span>
                      </div>
                    </TableCell>

                    {/* Delete */}
                    <TableCell align="right">
                      <Button
                        variant="danger-soft"
                        size="sm"
                        aria-label={`Remove ${item.item}`}
                        onClick={() => setItemToDelete(item.id)}
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Trash className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}

              {filtered.length === 0 && (
                <TableEmpty
                  colSpan={20}
                  title={
                    searchQuery
                      ? `No items match "${searchQuery}"`
                      : "No items in this category yet."
                  }
                />
              )}
            </TableBody>
          </Table>
        </TableCard>

        {/* Add row FAB */}
        <div className="fixed bottom-8 left-1/2 z-40 -translate-x-1/2">
          <Button variant="primary" pill onClick={addItem} className="shadow-xl">
            <Plus className="h-4 w-4" />
            Add Master Item
          </Button>
        </div>

        {/* Master Material Details Section */}
        <div className="mt-12">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#101010]">Master Material Details</h3>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setImportType("materials");
                  setImportDialogOpen(true);
                }}
              >
                <Upload className="h-3.5 w-3.5" /> Import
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
              >
                <Plus className="h-3.5 w-3.5" /> Add Material Detail
              </Button>
            </div>
          </div>
          <TableCard>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead align="center" className="w-14">
                    SL
                  </TableHead>
                  <TableHead>Material</TableHead>
                  <TableHead>Quality</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {materialDetails.map((detail, idx) => (
                  <TableRow key={detail.id} className="group">
                    <TableCell align="center" muted className="font-mono text-xs">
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
                        className="w-full border-none bg-transparent text-sm font-semibold text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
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
                        className="w-full border-none bg-transparent text-sm text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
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
                        className="w-full border-none bg-transparent text-sm text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
                        placeholder="e.g. Greenlam/Merino"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        variant="danger-soft"
                        size="sm"
                        aria-label="Remove material detail"
                        onClick={() =>
                          setMaterialDetails(materialDetails.filter((d) => d.id !== detail.id))
                        }
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Trash className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {materialDetails.length === 0 && (
                  <TableEmpty colSpan={5} title="No material details added." />
                )}
              </TableBody>
            </Table>
          </TableCard>
        </div>

        {/* Master Warranty Details Section */}
        <div className="mb-20 mt-10">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-[#101010]">Master Warranty Details</h3>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setImportType("warranties");
                  setImportDialogOpen(true);
                }}
              >
                <Upload className="h-3.5 w-3.5" /> Import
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
              >
                <Plus className="h-3.5 w-3.5" /> Add Warranty Detail
              </Button>
            </div>
          </div>
          <TableCard>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead align="center" className="w-14">
                    SL
                  </TableHead>
                  <TableHead>Material</TableHead>
                  <TableHead>Warranty Period</TableHead>
                  <TableHead>Condition</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {warrantyDetails.map((detail, idx) => (
                  <TableRow key={detail.id} className="group">
                    <TableCell align="center" muted className="font-mono text-xs">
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
                        className="w-full border-none bg-transparent text-sm font-semibold text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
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
                        className="w-full border-none bg-transparent text-sm text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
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
                        className="w-full border-none bg-transparent text-sm text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
                        placeholder="e.g. Manufacturing defect only"
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        variant="danger-soft"
                        size="sm"
                        aria-label="Remove warranty detail"
                        onClick={() =>
                          setWarrantyDetails(warrantyDetails.filter((d) => d.id !== detail.id))
                        }
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Trash className="h-3.5 w-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {warrantyDetails.length === 0 && (
                  <TableEmpty colSpan={5} title="No warranty details added." />
                )}
              </TableBody>
            </Table>
          </TableCard>
        </div>
      </div>

      {/* Delete confirmation */}
      <DeleteConfirmModal
        open={!!itemToDelete}
        itemName={priceList.find((i) => i.id === itemToDelete)?.item || "this item"}
        title="Remove Item"
        description="This item will be removed from future quotations."
        confirmLabel="Delete"
        onCancel={() => setItemToDelete(null)}
        onConfirm={() => {
          if (itemToDelete) {
            setPriceList((prev) => prev.filter((i) => i.id !== itemToDelete));
            setItemToDelete(null);
          }
        }}
      />

      {/* Version history */}
      <Dialog open={isHistoryOpen} onOpenChange={setIsHistoryOpen}>
        <DialogContent className="flex max-h-[80vh] max-w-2xl flex-col overflow-hidden">
          <DialogHeader className="shrink-0 border-b border-black/8 pb-3">
            <DialogTitle>Version History</DialogTitle>
            <DialogDescription>Restore past pricing snapshots at any time.</DialogDescription>
          </DialogHeader>
          <div className="flex-1 space-y-3 overflow-y-auto py-1">
            {history.length === 0 && (
              <EmptyState
                icon={<History className="h-6 w-6" />}
                title="No saved versions yet"
                description="Save changes to create your first pricing snapshot."
                action={
                  <Button variant="secondary" size="sm" onClick={() => setIsHistoryOpen(false)}>
                    Close
                  </Button>
                }
              />
            )}
            {history.map((version, idx) => (
              <div
                key={version.SK}
                className="flex items-center gap-4 rounded-xl border border-black/8 bg-[#f7f7f7] p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/8 bg-white text-[#616161]">
                  <History className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#101010]">
                      {version.versionName || `Snapshot ${history.length - idx}`}
                    </p>
                    <button
                      type="button"
                      onClick={() => renameVersion(version.SK, version.versionName)}
                      className="cursor-pointer text-[#616161] transition-colors hover:text-[#101010]"
                      aria-label="Rename snapshot"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-0.5 text-xs text-[#616161]">
                    {new Date(version.updatedAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    · {version.updatedBy || "Admin"} · {version.data?.length || 0} items
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    variant="subtle"
                    size="sm"
                    onClick={() => setPreviewVersion(version.data)}
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => restoreVersion(version.data)}
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Restore
                  </Button>
                  <Button
                    variant="danger-soft"
                    size="sm"
                    aria-label="Delete snapshot"
                    onClick={() => deleteVersion(version.SK)}
                  >
                    <Trash className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Version preview */}
      <Dialog open={!!previewVersion} onOpenChange={(open) => !open && setPreviewVersion(null)}>
        <DialogContent className="flex h-[85vh] max-w-5xl flex-col overflow-hidden">
          <DialogHeader className="shrink-0 border-b border-black/8 pb-3">
            <DialogTitle>Version Preview</DialogTitle>
            <DialogDescription>Read-only pricing snapshot</DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-auto">
            <TableCard>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">SL</TableHead>
                    <TableHead>Item</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead align="center">MDF</TableHead>
                    <TableHead align="center">MR Ply</TableHead>
                    <TableHead align="center">BWR 303</TableHead>
                    <TableHead align="center">BWP 710</TableHead>
                    <TableHead align="center">Century</TableHead>
                    <TableHead align="center">Base Rate</TableHead>
                    <TableHead align="center" className="text-[#0f7b4b]">
                      Margin%
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previewVersion?.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell muted className="font-mono text-xs">
                        {item.slNo}
                      </TableCell>
                      <TableCell className="font-semibold text-sm">{item.item}</TableCell>
                      <TableCell muted className="text-xs uppercase">
                        {item.category}
                      </TableCell>
                      <TableCell muted className="text-xs">
                        {UNIT_LABELS[item.unit as keyof typeof UNIT_LABELS] || item.unit}
                      </TableCell>
                      {(
                        ["MDF", "MR_PLY", "BWR_303", "BWP_710", "BWP_CENTURY"] as MaterialGrade[]
                      ).map((g) => (
                        <TableCell
                          key={g}
                          align="center"
                          numeric
                          muted
                          className="font-mono text-xs"
                        >
                          {item.materialRates?.[g] != null ? `₹${item.materialRates[g]}` : "—"}
                        </TableCell>
                      ))}
                      <TableCell align="center" numeric muted className="font-mono text-xs">
                        {item.baseRate != null ? `₹${item.baseRate}` : "—"}
                      </TableCell>
                      <TableCell
                        align="center"
                        numeric
                        className="font-mono text-xs font-semibold text-[#0f7b4b]"
                      >
                        {item.profitMargin != null ? `${item.profitMargin}%` : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableCard>
          </div>
          <DialogFooter className="shrink-0 border-t border-black/8 pt-3">
            <Button variant="secondary" onClick={() => setPreviewVersion(null)}>
              Close
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (previewVersion) restoreVersion(previewVersion);
              }}
            >
              <RotateCcw className="h-4 w-4" /> Restore This Version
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
