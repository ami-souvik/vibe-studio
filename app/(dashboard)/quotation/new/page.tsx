"use client";

import { useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { QuotationLineItem, Project, Quotation } from "@/types";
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
  Database,
  Eye,
  Loader2,
  Package,
  Layers,
  MapPin,
  Target,
  ArrowRightCircle,
  ChevronRight,
} from "lucide-react";
import { INITIAL_PRICE_LIST, PriceListItem } from "@/lib/prices";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { getItemComputedTotal } from "@/lib/quotation-utils";
import { QuotationPreviewDialog } from "@/components/quotations/quotation-preview-dialog";
import { toast } from "sonner";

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
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [rooms, setRooms] = useState<string[]>(["LIVING ROOM", "KITCHEN"]);
  const [activeRoom, setActiveRoom] = useState("LIVING ROOM");
  const [priceList, setPriceList] = useState<PriceListItem[]>(INITIAL_PRICE_LIST);
  const [masterSearch, setMasterSearch] = useState("");

  useEffect(() => {
    const loadBaseData = async () => {
      try {
        const [projRes, pricesRes] = await Promise.all([
          fetch("/api/projects").then((res) => res.json()),
          fetch("/api/prices").then((res) => res.json()),
        ]);
        setProjects(projRes);
        setPriceList(pricesRes);
      } catch (e) {
        console.error("Error loading builder data:", e);
      }
    };

    loadBaseData();

    if (quotationId) {
      fetch(`/api/quotation/${quotationId}`)
        .then((res) => res.json())
        .then((data: Quotation) => {
          setSelectedProjectId(data.projectId);
          setLineItems(data.lineItems);
          setDiscount(data.discount);
          setValidUntil(data.validUntil);

          const existingRooms = Array.from(
            new Set(data.lineItems.map((li: QuotationLineItem) => li.roomName))
          ) as string[];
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
        .then((res) => res.json())
        .then((data) => {
          setProject(data);
          const date = new Date();
          date.setDate(date.getDate() + 30);
          setValidUntil(date.toISOString().split("T")[0]);
        });
    }
  }, [selectedProjectId]);

  const addItem = (item: PriceListItem) => {
    const newItem: QuotationLineItem = {
      id: Math.random().toString(36).substr(2, 9),
      roomName: activeRoom,
      item: item.item,
      size: "",
      material: "MR",
      quantity: 1,
      amount: item.rates.MR || item.rates.FIXED || 0,
    };
    setLineItems([...lineItems, newItem]);
    toast.success(`${item.item} appended to ${activeRoom}`);
  };

  const addRoom = () => {
    const name = prompt("Enter Unit Identity (e.g. Master Suite, Gallery):");
    if (name && !rooms.includes(name.toUpperCase())) {
      const upName = name.toUpperCase();
      setRooms([...rooms, upName]);
      setActiveRoom(upName);
    }
  };

  const removeRoom = (roomName: string) => {
    if (!confirm(`Confirm terminal removal of ${roomName}?`)) return;
    setLineItems(lineItems.filter((li) => li.roomName !== roomName));
    setRooms(rooms.filter((r) => r !== roomName));
    if (activeRoom === roomName) setActiveRoom(rooms[0] || "");
  };

  const updateItem = (id: string, updates: Partial<QuotationLineItem>) => {
    const newItems = lineItems.map((item) => {
      if (item.id !== id) return item;
      const updated = { ...item, ...updates };

      if (updates.material || (updates.item && priceList.find((p) => p.item === updates.item))) {
        const masterItem = priceList.find((p) => p.item === updated.item);
        if (masterItem) {
          const material = (updated.material || "MR") as keyof typeof masterItem.rates;
          const newRate = masterItem.rates[material] || masterItem.rates.FIXED || 0;
          updated.amount = newRate;
        }
      }
      return updated;
    });
    setLineItems(newItems);
  };

  const removeItem = (id: string) => {
    setLineItems(lineItems.filter((item) => item.id !== id));
  };

  const calculateRoomTotal = (roomName: string) => {
    return lineItems
      .filter((item) => item.roomName === roomName)
      .reduce((sum, item) => sum + getItemComputedTotal(item), 0);
  };

  const isItemInvalid = (item: QuotationLineItem) => {
    return !item.item || !item.size || (item.amount || 0) <= 0 || (item.quantity || 0) <= 0;
  };

  const subtotal = lineItems.reduce((sum, item) => sum + getItemComputedTotal(item), 0);
  const finalPrice = Math.max(0, subtotal - discount);

  const saveQuotation = async () => {
    if (!selectedProjectId) {
      toast.error("Deployment target required.");
      setIsProjectPickerOpen(true);
      return;
    }

    const invalidItems = lineItems.filter((li) => !li.size || li.amount <= 0 || li.quantity <= 0);
    if (invalidItems.length > 0) {
      toast.error(`${invalidItems.length} spec units incomplete.`);
      return;
    }

    if (lineItems.length === 0) {
      toast.error("Inventory empty.");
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
          version: 1,
        }),
      });
      if (res.ok) {
        toast.success("Perspective finalized.");
        router.push(`/projects/${selectedProjectId}`);
      }
    } catch (e) {
      console.error(e);
      toast.error("Archiving failure.");
    } finally {
      setIsSaving(false);
    }
  };

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(projectSearch.toLowerCase())
  );
  const filteredMasterItems = priceList.filter((item) =>
    item.item.toLowerCase().includes(masterSearch.toLowerCase())
  );

  return (
    <PageContainer className="pb-32">
      <PageHeader
        title="Quotation Forge"
        description="Engineered estimation framework for architectural perspectives."
        actions={
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="rounded-full px-6 font-bold"
              onClick={() => router.back()}
            >
              Discard
            </Button>
            <Button
              variant="outline"
              className="rounded-full px-6 font-bold gap-2"
              onClick={() => setIsPreviewOpen(true)}
              disabled={lineItems.length === 0}
            >
              <Eye className="w-4 h-4" /> Snapshot
            </Button>
            <Button
              className="rounded-full bg-zinc-900 text-white font-bold px-8"
              onClick={saveQuotation}
              disabled={isSaving}
            >
              {isSaving ? "Finalizing Perspective..." : "Forge Artifact"}
            </Button>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-8 mt-6">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-300" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900 leading-none">
              Deployment Target:
            </span>
            <div className="relative">
              <div
                className="h-10 px-6 flex items-center justify-between border border-slate-100 bg-white rounded-[16px] cursor-pointer min-w-[320px] shadow-sm hover:shadow-md transition-all active:scale-95"
                onClick={() => setIsProjectPickerOpen(!isProjectPickerOpen)}
              >
                <span
                  className={cn(
                    "text-xs font-bold uppercase tracking-tight",
                    !selectedProjectId && "text-slate-300"
                  )}
                >
                  {projects.find((p) => p.id === selectedProjectId)?.name ||
                    "Locate Project Identity..."}
                </span>
                <ChevronDown
                  className={cn(
                    "w-4 h-4 transition-transform",
                    isProjectPickerOpen && "rotate-180"
                  )}
                />
              </div>
              {isProjectPickerOpen && (
                <div className="absolute top-12 left-0 w-full bg-white border border-slate-50 z-50 shadow-2xl rounded-[24px] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
                  <div className="p-4 border-b border-slate-50">
                    <Input
                      placeholder="Search Registry..."
                      value={projectSearch}
                      onChange={(e) => setProjectSearch(e.target.value)}
                      className="h-10 rounded-xl border-slate-100 bg-slate-50 text-xs font-bold"
                      autoFocus
                    />
                  </div>
                  <div className="max-h-64 overflow-y-auto p-2">
                    {filteredProjects.map((p) => (
                      <div
                        key={p.id}
                        className="px-6 py-4 hover:bg-slate-50 cursor-pointer rounded-2xl transition-colors group"
                        onClick={() => {
                          setSelectedProjectId(p.id);
                          setProjectSearch("");
                          setIsProjectPickerOpen(false);
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-black uppercase tracking-tight text-zinc-900 group-hover:translate-x-1 transition-transform">
                              {p.name}
                            </p>
                            <p className="text-[9px] font-bold text-slate-400 mt-1 uppercase tracking-widest">
                              {p.id.slice(0, 12)}
                            </p>
                          </div>
                          <ArrowRightCircle className="w-4 h-4 text-slate-100 group-hover:text-zinc-900 transition-colors" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 mt-12">
        <div className="lg:col-span-1 space-y-8">
          <Card className="rounded-[32px] border border-slate-100 bg-zinc-900 text-white shadow-xl overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl -mr-16 -mt-16" />
            <CardHeader className="p-8 border-b border-white/5 relative z-10">
              <div className="flex items-center justify-between">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">
                  Inventory Unit Matrix
                </h3>
                <Database className="w-4 h-4 opacity-50" />
              </div>
            </CardHeader>
            <CardContent className="p-0 relative z-10">
              <div className="p-4 border-b border-white/5 bg-white/5">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <Input
                    placeholder="Search perspective artifacts..."
                    value={masterSearch}
                    onChange={(e) => setMasterSearch(e.target.value)}
                    className="h-10 pl-10 rounded-xl border-none bg-zinc-800 text-white text-[11px] font-bold focus-visible:ring-1 focus-visible:ring-zinc-700"
                  />
                </div>
              </div>
              <div className="max-h-[500px] overflow-y-auto scrollbar-hide py-2">
                {filteredMasterItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 hover:bg-white/5 transition-colors group/item cursor-pointer border-b border-white/[0.02] last:border-0"
                    onClick={() => addItem(item)}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-tight text-white group-hover/item:translate-x-1 transition-transform">
                          {item.item}
                        </p>
                        <div className="flex items-center gap-2 mt-1.5 opacity-40 text-[9px] font-bold uppercase tracking-widest">
                          <Package className="w-3 h-3" />
                          <span>{item.type.replace("_", " ")}</span>
                          <span>&bull;</span>
                          <span>₹{item.rates.MR || item.rates.FIXED || 0}</span>
                        </div>
                      </div>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        className="rounded-full bg-white/5 text-zinc-400 group-hover/item:bg-white group-hover/item:text-zinc-900 shadow-sm transition-all"
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-[32px] border border-slate-100 bg-white shadow-sm overflow-hidden p-4">
            <div className="flex items-center justify-between mb-4 px-4 pt-4">
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                Unit Persistence
              </h4>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={addRoom}
                className="rounded-full hover:bg-zinc-900 hover:text-white transition-all shadow-sm border border-slate-50"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="space-y-1.5">
              {rooms.map((room) => (
                <div
                  key={room}
                  className={cn(
                    "p-4 rounded-2xl flex items-center justify-between cursor-pointer transition-all border group",
                    activeRoom === room
                      ? "bg-zinc-900 border-zinc-900 text-white shadow-xl scale-[1.02]"
                      : "bg-white border-slate-50 hover:border-slate-200"
                  )}
                  onClick={() => setActiveRoom(room)}
                >
                  <div className="flex items-center gap-3">
                    <Layers
                      className={cn(
                        "w-4 h-4",
                        activeRoom === room ? "text-white" : "text-slate-200"
                      )}
                    />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">
                      {room}
                    </span>
                  </div>
                  <ChevronRight
                    className={cn(
                      "w-4 h-4 opacity-0 transition-opacity",
                      activeRoom === room ? "opacity-100" : "group-hover:opacity-100"
                    )}
                  />
                </div>
              ))}
            </div>
          </Card>

          <Card className="rounded-[32px] border border-slate-100 bg-white shadow-sm overflow-hidden p-8 space-y-6">
            <div className="space-y-4">
              <div className="flex justify-between items-center text-zinc-900">
                <span className="text-[10px] font-black uppercase tracking-widest opacity-40">
                  Gross Estimation
                </span>
                <span className="text-sm font-black font-mono">₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-rose-500">
                    Reduction Matrix
                  </span>
                  <p className="text-[8px] font-bold text-slate-300 uppercase leading-none">
                    Contractual Offset
                  </p>
                </div>
                <Input
                  type="number"
                  value={discount}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  className="h-10 w-28 text-right rounded-xl border-slate-100 font-bold font-mono text-xs bg-slate-50"
                />
              </div>
            </div>
            <div className="bg-zinc-900 text-white p-8 rounded-[24px] shadow-2xl space-y-1 group">
              <p className="text-[9px] font-black uppercase tracking-[0.4em] opacity-40">
                Persistence Total
              </p>
              <h4 className="text-2xl font-bold tracking-tighter leading-tight">
                ₹{finalPrice.toLocaleString()}
              </h4>
              <div className="pt-4 flex justify-between items-center">
                <div className="h-0.5 w-12 bg-white/20 rounded-full group-hover:w-full transition-all duration-700" />
              </div>
            </div>
            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">
                Temporal Horizon
              </Label>
              <Input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="h-11 rounded-xl border-slate-100 font-bold text-xs shadow-sm"
              />
            </div>
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-12">
          {rooms.map((room) => {
            const items = lineItems.filter((li) => li.roomName === room);
            if (items.length === 0 && room !== activeRoom) return null;

            return (
              <div key={room} className="animate-in fade-in duration-700 space-y-6">
                <div className="flex items-center justify-between px-6">
                  <div className="flex items-center gap-4">
                    <div className="w-5 h-5 rounded-lg bg-zinc-900 flex items-center justify-center text-white text-[10px] font-black">
                      {rooms.indexOf(room) + 1}
                    </div>
                    <h4 className="text-sm font-black uppercase tracking-[0.4em] text-zinc-900">
                      {room}
                    </h4>
                  </div>
                  <div className="flex items-center gap-8">
                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-300">
                      Section Persistence:{" "}
                      <span className="text-zinc-900">
                        ₹{calculateRoomTotal(room).toLocaleString()}
                      </span>
                    </p>
                    <button
                      onClick={() => removeRoom(room)}
                      className="p-2 text-slate-200 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-all"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="bg-white border border-slate-100 rounded-[40px] shadow-sm overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 border-b border-slate-100">
                        <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
                          Unit Identification
                        </th>
                        <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
                          Matrix
                        </th>
                        <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400">
                          Specs
                        </th>
                        <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 text-center">
                          Quant
                        </th>
                        <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 text-right">
                          Rate
                        </th>
                        <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 text-right">
                          Aggregate
                        </th>
                        <th className="px-4 py-6 w-10"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {items.map((item) => (
                        <tr
                          key={item.id}
                          className={cn(
                            "group hover:bg-slate-50/30 transition-all",
                            isItemInvalid(item) && "bg-rose-50/20"
                          )}
                        >
                          <td className="px-8 py-6">
                            <Input
                              value={item.item || ""}
                              onChange={(e) => updateItem(item.id, { item: e.target.value })}
                              className="h-10 border-none p-0 focus-visible:ring-0 font-bold text-sm tracking-tight bg-transparent"
                              placeholder="Artifact Specification Required"
                            />
                          </td>
                          <td className="px-8 py-6">
                            <select
                              value={item.material}
                              onChange={(e) =>
                                updateItem(item.id, {
                                  material: e.target.value as QuotationLineItem["material"],
                                })
                              }
                              className="h-8 rounded-lg border-slate-100 text-[10px] font-black uppercase px-2 bg-slate-50/50"
                            >
                              <option value="MDF">MDF</option>
                              <option value="MR">MR</option>
                              <option value="BWR_303">BWR 303</option>
                              <option value="BWP_710">BWP 710</option>
                              <option value="BWP_CENTURY">BWP Century</option>
                            </select>
                          </td>
                          <td className="px-8 py-6">
                            <Input
                              value={item.size || ""}
                              placeholder="Standard Size (L x B)"
                              onChange={(e) => updateItem(item.id, { size: e.target.value })}
                              className="h-8 border-none p-0 focus-visible:ring-0 text-xs font-mono font-bold bg-transparent"
                            />
                          </td>
                          <td className="px-8 py-6">
                            <Input
                              type="number"
                              value={item.quantity || 0}
                              onChange={(e) =>
                                updateItem(item.id, { quantity: parseInt(e.target.value) || 0 })
                              }
                              className="h-8 w-12 border-none p-0 focus-visible:ring-0 text-center font-black text-sm bg-transparent"
                            />
                          </td>
                          <td className="px-8 py-6 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <span className="text-[9px] font-black text-slate-300">₹</span>
                              <Input
                                type="number"
                                value={item.amount || 0}
                                onChange={(e) =>
                                  updateItem(item.id, { amount: parseFloat(e.target.value) || 0 })
                                }
                                className="h-8 w-24 border-none p-0 focus-visible:ring-0 text-right font-mono font-bold text-xs bg-transparent"
                              />
                            </div>
                          </td>
                          <td className="px-8 py-6 text-right bg-slate-50/30">
                            <span className="text-sm font-black font-mono text-zinc-900 tracking-tight">
                              ₹{getItemComputedTotal(item).toLocaleString()}
                            </span>
                          </td>
                          <td className="px-6 py-6 text-right">
                            <button
                              onClick={() => removeItem(item.id)}
                              className="text-slate-100 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {items.length === 0 && (
                        <tr>
                          <td colSpan={7} className="px-8 py-20 text-center">
                            <div className="flex flex-col items-center gap-4">
                              <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center">
                                <Plus className="w-6 h-6 text-slate-200" />
                              </div>
                              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-300">
                                Manifest Unit Artifacts
                              </p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}

          {lineItems.length === 0 && (
            <div className="h-[600px] border-2 border-dashed border-slate-100 rounded-[64px] flex flex-col items-center justify-center bg-white/50 backdrop-blur-sm px-20 text-center space-y-8">
              <div className="w-24 h-24 rounded-[40px] bg-white shadow-2xl flex items-center justify-center animate-bounce duration-[3000ms]">
                <Calculator className="w-10 h-10 text-slate-200" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold tracking-tight text-zinc-900">
                  Initialize Architectural Perspective
                </h3>
                <p className="text-sm font-medium text-slate-400 max-w-md mx-auto leading-relaxed">
                  Populate your workspace by appending rooms and curating artifacts from the master
                  repository.
                </p>
              </div>
              <Button
                onClick={addRoom}
                className="h-12 px-10 rounded-full bg-zinc-900 text-white font-black uppercase text-[10px] tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all"
              >
                Initiate Unit
              </Button>
            </div>
          )}
        </div>
      </div>

      <QuotationPreviewDialog
        open={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        project={project}
        lineItems={lineItems}
        subtotal={subtotal}
        discount={discount}
        finalPrice={finalPrice}
        validUntil={validUntil}
      />
    </PageContainer>
  );
}
