"use client";

import { useEffect, useState, useRef } from "react";

import { useSearchParams, useRouter } from "next/navigation";
import { QuotationLineItem, Project, Quotation, Lead, SiteVisitDraft } from "@/types";

import { Button } from "shared";
import { Input, Label } from "@/components/ui/core";
import {
  Plus,
  Trash,
  Calculator,
  ChevronDown,
  Search,
  Calendar,
  Database,
  Eye,
  Package,
  Layers,
  ArrowRightCircle,
  ChevronRight,
  Copy,
  Pencil,
  Briefcase,
  Star,
  FolderRoot,
} from "lucide-react";
import { INITIAL_PRICE_LIST, PriceListItem } from "@/lib/prices";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import {
  getItemComputedTotal,
  getVendorComputedTotal,
  getClientComputedTotal,
} from "@/lib/quotation-utils";
import { QuotationPreviewDialog } from "@/components/quotations/quotation-preview-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function NewQuotationPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const projectId = searchParams.get("projectId");
  const leadId = searchParams.get("leadId");
  const quotationIdParam = searchParams.get("id");
  const quotationIdRef = useRef<string | null>(quotationIdParam);
  const currentVersionRef = useRef<number>(1); // tracks the last saved version
  const [autoSaveStatus, setAutoSaveStatus] = useState<"idle" | "saving" | "saved">("idle");

  const [projects, setProjects] = useState<Project[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState(projectId || "");
  const [selectedLeadId, setSelectedLeadId] = useState(leadId || "");
  const [projectSearch, setProjectSearch] = useState("");
  const [isProjectMenuOpen, setIsProjectMenuOpen] = useState(false);
  const [showProjectHighlight, setShowProjectHighlight] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    // Trigger highlight on landing if project is not selected
    if (!selectedProjectId && !selectedLeadId) {
      const timer = setTimeout(() => setShowProjectHighlight(true), 500);
      return () => clearTimeout(timer);
    }
  }, [selectedProjectId, selectedLeadId]);
  const [project, setProject] = useState<Project | null>(null);
  const [lead, setLead] = useState<Lead | null>(null);
  const [siteVisit, setSiteVisit] = useState<SiteVisitDraft | null>(null);
  const [lineItems, setLineItems] = useState<QuotationLineItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [validUntil, setValidUntil] = useState("");
  const [itemToClone, setItemToClone] = useState<QuotationLineItem | null>(null);
  const [isCloneDialogOpen, setIsCloneDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [rooms, setRooms] = useState<string[]>(["LIVING ROOM", "KITCHEN"]);
  const [activeRoom, setActiveRoom] = useState("LIVING ROOM");
  const [priceList, setPriceList] = useState<PriceListItem[]>(INITIAL_PRICE_LIST);
  const [masterSearch, setMasterSearch] = useState("");

  useEffect(() => {
    const loadBaseData = async () => {
      try {
        const [projRes, leadsRes, pricesRes] = await Promise.all([
          fetch("/api/projects").then((res) => res.json()),
          fetch("/api/leads").then((res) => res.json()),
          fetch("/api/prices").then((res) => res.json()),
        ]);
        setProjects(projRes);
        setLeads(leadsRes);
        setPriceList(pricesRes);
      } catch (e) {
        console.error("Error loading builder data:", e);
      }
    };

    loadBaseData();

    if (quotationIdParam) {
      fetch(`/api/quotation/${quotationIdParam}`)
        .then((res) => res.json())
        .then((data: Quotation) => {
          setSelectedProjectId(data.projectId || "");
          setSelectedLeadId(data.leadId || "");
          setLineItems(data.lineItems);
          setDiscount(data.discount);
          setValidUntil(data.validUntil);
          // Track the loaded version so saves can bump it
          currentVersionRef.current = data.version ?? 1;

          const existingRooms = Array.from(
            new Set(data.lineItems.map((li: QuotationLineItem) => li.roomName))
          ) as string[];
          if (existingRooms.length > 0) {
            setRooms(existingRooms);
            setActiveRoom(existingRooms[0]);
          }
        });
    }
  }, [quotationIdParam]);

  useEffect(() => {
    if (selectedProjectId) {
      fetch(`/api/projects/${selectedProjectId}`)
        .then((res) => res.json())
        .then((data) => {
          setProject(data);
          const date = new Date();
          date.setDate(date.getDate() + 30);
          setValidUntil(date.toISOString().split("T")[0]);

          // Fetch the lead connected to this project for PDF client details
          if (data?.leadId) {
            fetch(`/api/leads/${data.leadId}`)
              .then((res) => res.json())
              .then((leadData) => {
                setLead(leadData);
                // Fetch site visit for this lead
                fetch(`/api/site-visit?leadId=${data.leadId}`)
                  .then((r) => r.json())
                  .then((svData) => {
                    if (Array.isArray(svData) && svData.length > 0) {
                      setSiteVisit(svData[svData.length - 1]);
                    }
                  });
              });
          }
        });
    }
  }, [selectedProjectId]);

  useEffect(() => {
    if (selectedLeadId) {
      fetch(`/api/leads/${selectedLeadId}`)
        .then((res) => res.json())
        .then((data) => {
          setLead(data);
          const date = new Date();
          date.setDate(date.getDate() + 30);
          setValidUntil(date.toISOString().split("T")[0]);

          // Fetch site visit for this lead
          fetch(`/api/site-visit?leadId=${selectedLeadId}`)
            .then((r) => r.json())
            .then((svData) => {
              if (Array.isArray(svData) && svData.length > 0) {
                setSiteVisit(svData[svData.length - 1]);
              }
            });
        });
    }
  }, [selectedLeadId]);

  const addItem = (item: PriceListItem) => {
    const newItem: QuotationLineItem = {
      id: Math.random().toString(36).substr(2, 9),
      roomName: activeRoom,
      item: item.item,
      size: "",
      material: "MR",
      quantity: 1,
      amount: item.rates.MR || item.rates.FIXED || 0,
      profitAmount: item.profitAmount || 0,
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

  const renameRoom = (oldName: string) => {
    const newName = prompt(`Rename "${oldName}" to:`, oldName);
    if (!newName) return;
    const upNewName = newName.toUpperCase();
    if (upNewName === oldName) return;

    if (rooms.includes(upNewName)) {
      toast.error("A room with this name already exists.");
      return;
    }

    setRooms(rooms.map((r) => (r === oldName ? upNewName : r)));
    setLineItems(
      lineItems.map((li) => (li.roomName === oldName ? { ...li, roomName: upNewName } : li))
    );
    if (activeRoom === oldName) setActiveRoom(upNewName);
    toast.success(`Renamed ${oldName} to ${upNewName}`);
  };

  const moveRoom = (index: number, direction: "up" | "down") => {
    const newRooms = [...rooms];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= rooms.length) return;
    [newRooms[index], newRooms[targetIndex]] = [newRooms[targetIndex], newRooms[index]];
    setRooms(newRooms);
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
          if (updates.item) {
            updated.profitAmount = masterItem.profitAmount || 0;
          }
        }
      }
      return updated;
    });
    setLineItems(newItems);
  };

  const removeItem = (id: string) => {
    setLineItems(lineItems.filter((item) => item.id !== id));
  };

  const cloneItem = (item: QuotationLineItem, targetRoom?: string) => {
    const cloned: QuotationLineItem = {
      ...item,
      id: Math.random().toString(36).substr(2, 9),
      roomName: targetRoom || item.roomName,
    };
    setLineItems([...lineItems, cloned]);
    toast.success(`Copied to ${cloned.roomName}`);
    setIsCloneDialogOpen(false);
    setItemToClone(null);
  };

  const addCustomItem = (roomName?: string) => {
    const newItem: QuotationLineItem = {
      id: Math.random().toString(36).substr(2, 9),
      roomName: roomName || activeRoom,
      item: "",
      size: "",
      material: "",
      quantity: 1,
      amount: 0,
    };
    setLineItems([...lineItems, newItem]);
  };

  const calculateRoomTotal = (roomName: string) => {
    return lineItems
      .filter((item) => item.roomName === roomName)
      .reduce((sum, item) => sum + getItemComputedTotal(item), 0);
  };

  const isItemInvalid = (item: QuotationLineItem) => {
    return (
      !item.item ||
      (item.amount || 0) <= 0 ||
      (String(item.quantity) !== "" && (item.quantity || 0) <= 0)
    );
  };

  const subtotal = lineItems.reduce((sum, item) => sum + getClientComputedTotal(item), 0);
  const vendorSubtotal = lineItems.reduce((sum, item) => sum + getVendorComputedTotal(item), 0);
  const totalProfit = subtotal - vendorSubtotal;
  const finalPrice = Math.max(0, subtotal - discount);

  const saveQuotation = async () => {
    if (!selectedProjectId && !selectedLeadId) {
      toast.error("Select a project or lead first.");
      setShowProjectHighlight(true);
      setIsProjectMenuOpen(true);
      setTimeout(() => setShowProjectHighlight(false), 3000);
      return;
    }

    if (lineItems.length === 0) {
      toast.error("Add at least one line item.");
      return;
    }

    setIsSaving(true);
    try {
      const qId = quotationIdRef.current;
      const url = qId ? `/api/quotation/${qId}` : "/api/quotation";
      const method = qId ? "PUT" : "POST";

      const nextVersion = qId ? currentVersionRef.current + 1 : 1;
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: selectedProjectId || undefined,
          leadId: selectedLeadId || undefined,
          lineItems,
          total: subtotal,
          discount,
          finalPrice,
          validUntil,
          status: "draft",
          version: nextVersion,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (!qId && data?.id) {
          quotationIdRef.current = data.id;
          window.history.replaceState(null, "", `/quotation/new?id=${data.id}`);
        }
        currentVersionRef.current = nextVersion;
        toast.success(`Quotation saved (v${nextVersion}).`);
        const redirectPath = selectedProjectId
          ? `/projects/${selectedProjectId}`
          : `/leads/${selectedLeadId}`;
        router.push(redirectPath);
      }
    } catch (e) {
      console.error(e);
      toast.error("Save failed.");
    } finally {
      setIsSaving(false);
    }
  };

  // Auto-save effect — works for both new and existing quotations
  useEffect(() => {
    if (lineItems.length === 0) return;
    if (!selectedProjectId && !selectedLeadId) return;

    const timer = setTimeout(() => {
      const autoSave = async () => {
        setAutoSaveStatus("saving");
        try {
          const qId = quotationIdRef.current;
          const url = qId ? `/api/quotation/${qId}` : "/api/quotation";
          const method = qId ? "PUT" : "POST";

          const nextVersion = qId ? currentVersionRef.current + 1 : 1;
          const res = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              projectId: selectedProjectId || undefined,
              leadId: selectedLeadId || undefined,
              lineItems,
              total: subtotal,
              discount,
              finalPrice,
              validUntil,
              status: "draft",
              version: nextVersion,
            }),
          });

          if (res.ok) {
            const data = await res.json();
            if (!qId && data?.id) {
              quotationIdRef.current = data.id;
              window.history.replaceState(null, "", `/quotation/new?id=${data.id}`);
            }
            currentVersionRef.current = nextVersion;
            setAutoSaveStatus("saved");
            setTimeout(() => setAutoSaveStatus("idle"), 2000);
          }
        } catch (e) {
          console.error("Auto-save failed", e);
          setAutoSaveStatus("idle");
        }
      };
      autoSave();
    }, 2500);

    return () => clearTimeout(timer);
  }, [lineItems, discount, validUntil, selectedProjectId, selectedLeadId, subtotal, finalPrice]);

  const filteredMasterItems = priceList.filter((item) =>
    item.item.toLowerCase().includes(masterSearch.toLowerCase())
  );

  return (
    <PageContainer className="pb-32">
      <PageHeader
        title="Create Quotation"
        description="Build and manage estimates for your projects."
        actions={
          <div className="flex items-center gap-3">
            {autoSaveStatus === "saving" && (
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8] animate-pulse">
                Auto-saving...
              </span>
            )}
            {autoSaveStatus === "saved" && (
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">
                ✓ Saved
              </span>
            )}
            <Button
              variant="outline"
              className="rounded-full px-6 font-bold"
              onClick={() => router.back()}
            >
              Cancel
            </Button>
            <Button
              variant="outline"
              className="rounded-full px-6 font-bold gap-2"
              onClick={() => setIsPreviewOpen(true)}
              disabled={lineItems.length === 0}
            >
              <Eye className="w-4 h-4" /> Preview Document
            </Button>
            <Button
              className="rounded-full bg-zinc-900 text-white font-bold px-8"
              onClick={saveQuotation}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save & Close"}
            </Button>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-8 mt-6">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#5C6080]" />
            <span className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-900 leading-none">
              Project:
            </span>
            <div className="flex gap-10 items-center mt-1">
              <div className="group relative">
                <div
                  className={cn(
                    "h-12 w-80 bg-[#1A1D2B] border border-slate-50 flex items-center justify-between px-6 cursor-pointer transition-all rounded-[20px] hover:border-[#363A52]",
                    isProjectMenuOpen && "border-zinc-900 shadow-xl",
                    showProjectHighlight &&
                      !selectedProjectId &&
                      !selectedLeadId &&
                      "ring-4 ring-rose-500/30 border-rose-500 shadow-[0_0_20px_rgba(244,63,94,0.1)]"
                  )}
                  onClick={() => {
                    setIsProjectMenuOpen(!isProjectMenuOpen);
                    setShowProjectHighlight(false);
                  }}
                >
                  <div className="flex items-center gap-3">
                    <FolderRoot className="w-4 h-4 text-[#5C6080]" />
                    <span
                      className={cn(
                        "text-[10px] font-black uppercase tracking-widest truncate",
                        !selectedProjectId && !selectedLeadId ? "text-[#9498B8]" : "text-[#F0F2FA]"
                      )}
                    >
                      {projects.find((p) => p.id === selectedProjectId)?.name ||
                        leads.find((l) => l.id === selectedLeadId)?.name ||
                        "Select Project or Lead..."}
                    </span>
                    <ChevronDown
                      className={cn(
                        "w-3 h-3 transition-transform text-[#5C6080]",
                        isProjectMenuOpen && "rotate-180"
                      )}
                    />
                  </div>
                </div>

                {isProjectMenuOpen && (
                  <div className="absolute top-12 left-0 w-full bg-[#1A1D2B] border border-slate-50 z-50 shadow-2xl rounded-[24px] animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="p-4 border-b border-slate-50">
                      <Input
                        placeholder="Search Projects or Leads..."
                        value={projectSearch}
                        onChange={(e) => setProjectSearch(e.target.value)}
                        className="h-10 rounded-xl border-[#2A2D3E] bg-[#212436] text-xs font-bold"
                      />
                    </div>
                    <div className="max-h-[300px] overflow-y-auto scrollbar-hide py-3">
                      {projects
                        .filter((p) => p.name.toLowerCase().includes(projectSearch.toLowerCase()))
                        .map((p) => (
                          <div
                            key={p.id}
                            onClick={() => {
                              setSelectedProjectId(p.id);
                              setSelectedLeadId("");
                              setIsProjectMenuOpen(false);
                            }}
                            className="px-6 py-4 hover:bg-[#212436] cursor-pointer flex items-center justify-between group"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-8 h-8 rounded-full bg-[#212436] flex items-center justify-center">
                                <Briefcase className="w-3.5 h-3.5 text-[#9498B8] group-hover:text-[#F0F2FA]" />
                              </div>
                              <div>
                                <p className="text-xs font-black uppercase tracking-tight text-[#F0F2FA]">
                                  {p.name}
                                </p>
                                <p className="text-[9px] font-bold text-[#9498B8] uppercase tracking-widest mt-1">
                                  Project Identity
                                </p>
                              </div>
                            </div>
                            <ArrowRightCircle className="w-4 h-4 text-slate-100 group-hover:text-[#F0F2FA] transition-colors" />
                          </div>
                        ))}
                      {leads
                        .filter((l) => l.name.toLowerCase().includes(projectSearch.toLowerCase()))
                        .map((l) => (
                          <div
                            key={l.id}
                            onClick={() => {
                              setSelectedLeadId(l.id);
                              setSelectedProjectId("");
                              setIsProjectMenuOpen(false);
                            }}
                            className="px-6 py-4 hover:bg-[#212436] cursor-pointer flex items-center justify-between group"
                          >
                            <div className="flex items-center gap-4">
                              <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center">
                                <Star className="w-3.5 h-3.5 text-emerald-400 group-hover:text-emerald-600" />
                              </div>
                              <div>
                                <p className="text-xs font-black uppercase tracking-tight text-[#F0F2FA] group-hover:translate-x-1 transition-transform">
                                  {l.name}
                                </p>
                                <p className="text-[9px] font-bold text-[#9498B8] uppercase tracking-widest mt-1">
                                  Opportunity Lead
                                </p>
                              </div>
                            </div>
                            <ArrowRightCircle className="w-4 h-4 text-slate-100 group-hover:text-[#F0F2FA] transition-colors" />
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </PageHeader>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-10 mt-12 relative">
        <div className="lg:col-span-1 sticky top-6 self-start max-h-[calc(100vh-2rem)] scrollbar-hide pb-10">
          <div className="space-y-6">
            <div className="bg-[#1A1D2B] border border-[#2A2D3E] rounded-[24px] shadow-sm overflow-hidden group">
              <div className="px-6 py-4 border-b border-slate-50 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    Master Inventory
                  </div>
                  <Database className="w-4 h-4 text-[#5C6080]" />
                </div>
              </div>
              <div className="relative z-10">
                <div className="p-3 border-b border-slate-50 bg-[#212436]/50">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9498B8]" />
                    <Input
                      placeholder="Search archived items..."
                      value={masterSearch}
                      onChange={(e) => setMasterSearch(e.target.value)}
                      className="h-10 pl-10 border-[#2A2D3E] bg-[#1A1D2B] text-[#F0F2FA] text-[11px] font-bold rounded-xl focus-visible:ring-1 focus-visible:ring-slate-200"
                    />
                  </div>
                </div>
                <div className="max-h-[500px] overflow-y-auto scrollbar-hide py-2">
                  {filteredMasterItems.map((item) => (
                    <div
                      key={item.id}
                      className="p-5 hover:bg-[#1A1D2B]/5 transition-colors group/item cursor-pointer border-b border-white/[0.02] last:border-0"
                      onClick={() => addItem(item)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-[11px] font-black uppercase tracking-tight text-[#F0F2FA] group-hover/item:translate-x-1 transition-transform">
                            {item.item}
                          </p>
                          <div className="flex items-center gap-2 mt-1.5 text-[9px] font-bold uppercase tracking-widest text-[#9498B8]">
                            <Package className="w-3 h-3 text-[#5C6080]" />
                            <span>{item.type.replace("_", " ")}</span>
                            <span>&bull;</span>
                            <span className="text-zinc-600">
                              Rs.{item.rates.MR || item.rates.FIXED || 0}
                            </span>
                          </div>
                        </div>
                        <Button
                          size="icon-sm"
                          variant="ghost"
                          className="rounded-full bg-[#212436] text-[#9498B8] group-hover/item:bg-indigo-600 group-hover/item:text-white shadow-sm transition-all"
                        >
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="px-6 py-2">
                <div className="flex items-center justify-between w-full">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-zinc-800">
                    Rooms
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={addRoom}
                    className="rounded-full hover:bg-zinc-900 hover:text-white transition-all shadow-sm border border-slate-50"
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="space-y-1.5">
                {rooms.map((room) => (
                  <div
                    key={room}
                    className={cn(
                      "px-6 py-4 flex items-center justify-between cursor-pointer transition-all border rounded-2xl group",
                      activeRoom === room
                        ? "bg-indigo-50/50 border-indigo-200 text-indigo-700 shadow-sm"
                        : "bg-[#1A1D2B] border-slate-50 hover:border-[#2A2D3E]"
                    )}
                    onClick={() => setActiveRoom(room)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            moveRoom(rooms.indexOf(room), "up");
                          }}
                          disabled={rooms.indexOf(room) === 0}
                          className="p-0.5 hover:bg-zinc-700 rounded text-xs disabled:opacity-20"
                        >
                          <ChevronDown className="w-3 h-3 rotate-180" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            moveRoom(rooms.indexOf(room), "down");
                          }}
                          disabled={rooms.indexOf(room) === rooms.length - 1}
                          className="p-0.5 hover:bg-zinc-700 rounded text-xs disabled:opacity-20"
                        >
                          <ChevronDown className="w-3 h-3" />
                        </button>
                      </div>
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
                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          renameRoom(room);
                        }}
                        className={cn(
                          "p-2 rounded-full transition-all",
                          activeRoom === room
                            ? "text-white/40 hover:text-white hover:bg-[#1A1D2B]/10"
                            : "text-slate-200 hover:text-[#F0F2FA] hover:bg-slate-100"
                        )}
                        title="Rename Room"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <ChevronRight
                        className={cn(
                          "w-4 h-4 opacity-0 transition-opacity",
                          activeRoom === room ? "opacity-100" : "group-hover:opacity-100"
                        )}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-4">
                <div className="px-4 flex justify-between items-center text-[#F0F2FA]">
                  <span className="text-[10px] font-black uppercase tracking-widest opacity-40">
                    Subtotal
                  </span>
                  <span className="text-sm font-black font-mono">
                    Rs.{subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="px-4 flex justify-between items-center gap-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#F0F2FA]">
                    Additional Discount
                  </span>
                  <Input
                    type="number"
                    value={discount === 0 ? 0 : discount || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDiscount(val === "" ? ("" as unknown as number) : parseFloat(val));
                    }}
                    onBlur={(e) => {
                      if (e.target.value === "") {
                        setDiscount(0);
                      }
                    }}
                    className="h-10 w-28 text-right rounded-xl border-[#2A2D3E] font-bold font-mono text-xs bg-[#212436]"
                  />
                </div>
              </div>
              <div className="bg-[#212436] p-10 text-end rounded-[32px] border border-[#2A2D3E]/50 space-y-1 group">
                <p className="text-[10px] text-[#9498B8] uppercase tracking-[0.4em] font-black">
                  Final Valuation
                </p>
                <h4 className="text-3xl font-black text-[#F0F2FA] tracking-tighter leading-tight mt-2">
                  Rs.{finalPrice.toLocaleString()}
                </h4>
                <div className="pt-6 flex justify-end items-center">
                  <div className="h-1 w-12 bg-indigo-100 rounded-full group-hover:w-full transition-all duration-1000" />
                </div>
              </div>
              <div className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8] ml-1">
                  Valid Until
                </Label>
                <Input
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="h-11 rounded-xl border-[#2A2D3E] font-bold text-xs shadow-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-12">
          {rooms.map((room) => {
            const items = lineItems.filter((li) => li.roomName === room);
            if (items.length === 0 && room !== activeRoom) return null;

            return (
              <div key={room} className="animate-in fade-in duration-700 space-y-6">
                <div className="flex items-center justify-between px-6">
                  <div className="flex items-center gap-4">
                    <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center text-zinc-500 text-[10px] font-black">
                      {rooms.indexOf(room) + 1}
                    </div>
                    <h4 className="text-[11px] font-black uppercase tracking-[0.4em] text-zinc-400">
                      {room}
                    </h4>
                  </div>
                  <div className="flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => addCustomItem(room)}
                      className="text-[9px] font-black uppercase tracking-widest text-[#9498B8] hover:text-[#F0F2FA] border border-dashed border-[#363A52] rounded-xl px-4"
                    >
                      <Plus className="w-3 h-3 mr-2" /> Add Custom Item
                    </Button>
                    <div className="flex items-center gap-8">
                      <p className="text-[9px] font-black uppercase tracking-widest text-[#5C6080]">
                        Area Total:{" "}
                        <span className="text-[#F0F2FA]">
                          Rs.{calculateRoomTotal(room).toLocaleString()}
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
                </div>

                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#212436]/50 border-b border-[#2A2D3E]">
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.2em] text-[#9498B8]">
                        Item Name
                      </th>
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.2em] text-[#9498B8]">
                        Material
                      </th>
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.2em] text-[#9498B8]">
                        Size (L x W)
                      </th>
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.2em] text-[#9498B8] text-center">
                        QTY
                      </th>
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.2em] text-[#9498B8] text-right">
                        Rate (Rs.)
                      </th>
                      <th className="px-8 py-6 text-[9px] font-black uppercase tracking-[0.2em] text-[#9498B8] text-right">
                        Total (Rs.)
                      </th>
                      <th className="px-4 py-6 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {items.map((item) => (
                      <tr
                        key={item.id}
                        className={cn(
                          "group hover:bg-[#212436]/30 transition-all",
                          isItemInvalid(item) && "bg-rose-50/20"
                        )}
                      >
                        <td className="px-8 py-6">
                          <textarea
                            value={item.item || ""}
                            onChange={(e) => updateItem(item.id, { item: e.target.value })}
                            className="w-full min-h-[40px] border-none p-0 focus:ring-0 font-bold text-sm tracking-tight bg-transparent resize-none overflow-hidden"
                            placeholder="Item Name"
                            rows={1}
                            onInput={(e) => {
                              const target = e.target as HTMLTextAreaElement;
                              target.style.height = "auto";
                              target.style.height = target.scrollHeight + "px";
                            }}
                          />
                        </td>
                        <td className="px-8 py-6">
                          <Input
                            value={item.material || ""}
                            onChange={(e) => updateItem(item.id, { material: e.target.value })}
                            className="h-8 rounded-lg border-[#2A2D3E] text-[10px] font-black uppercase px-2 bg-[#212436]/50"
                            placeholder="Material"
                            list="material-options"
                          />
                        </td>
                        <td className="px-8 py-6">
                          <Input
                            value={item.size || ""}
                            placeholder="Size"
                            onChange={(e) => updateItem(item.id, { size: e.target.value })}
                            className="h-8 border-none p-0 focus-visible:ring-0 text-xs font-mono font-bold bg-transparent"
                          />
                        </td>
                        <td className="px-8 py-6">
                          <Input
                            type="number"
                            value={item.quantity === 0 ? 0 : item.quantity || ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              updateItem(item.id, {
                                quantity: val === "" ? ("" as unknown as number) : parseInt(val),
                              });
                            }}
                            className="h-8 w-12 border-none p-0 focus-visible:ring-0 text-center font-black text-sm bg-transparent"
                          />
                        </td>
                        <td className="px-8 py-6 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <span className="text-[9px] font-black text-[#5C6080]">Rs.</span>
                            <Input
                              type="number"
                              value={item.amount === 0 ? 0 : item.amount || ""}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateItem(item.id, {
                                  amount: val === "" ? ("" as unknown as number) : parseFloat(val),
                                });
                              }}
                              onBlur={(e) => {
                                if (e.target.value === "") {
                                  updateItem(item.id, { amount: 0 });
                                }
                              }}
                              className="h-8 w-24 border-none p-0 focus-visible:ring-0 text-right font-mono font-bold text-xs bg-transparent"
                            />
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right bg-[#212436]/30">
                          <span className="text-sm font-black font-mono text-[#F0F2FA] tracking-tight block">
                            Rs.{getClientComputedTotal(item).toLocaleString()}
                          </span>
                        </td>
                        <td className="px-6 py-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setItemToClone(item);
                                setIsCloneDialogOpen(true);
                              }}
                              className="text-[#F0F2FA] opacity-30 hover:opacity-100 transition-all"
                              title="Clone to Room"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => removeItem(item.id)}
                              className="text-rose-500 opacity-30 hover:opacity-100 transition-all"
                              title="Delete"
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {items.length === 0 && (
                      <tr>
                        <td colSpan={7} className="px-8 py-20 text-center">
                          <div className="flex flex-col items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-[#212436] border border-[#2A2D3E] flex items-center justify-center">
                              <Plus className="w-6 h-6 text-slate-200" />
                            </div>
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#5C6080]">
                              Add Selected Items
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            );
          })}

          {lineItems.length === 0 && (
            <div className="h-[600px] border-2 border-dashed border-[#2A2D3E] rounded-[64px] flex flex-col items-center justify-center bg-[#1A1D2B]/50 backdrop-blur-sm px-20 text-center space-y-8">
              <div className="w-24 h-24 bg-[#1A1D2B] shadow-2xl flex items-center justify-center animate-bounce duration-[3000ms]">
                <Calculator className="w-10 h-10 text-slate-200" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-bold tracking-tight text-[#F0F2FA]">
                  Start Your Estimate
                </h3>
                <p className="text-sm font-medium text-[#9498B8] max-w-md mx-auto leading-relaxed">
                  Populate your workspace by adding rooms and adding items from the master list.
                </p>
              </div>
              <Button
                onClick={addRoom}
                className="h-12 px-10 rounded-full bg-zinc-900 text-white font-black uppercase text-[10px] tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all"
              >
                Add Room
              </Button>
            </div>
          )}
        </div>
      </div>

      {isMounted && (
        <QuotationPreviewDialog
          open={isPreviewOpen}
          onOpenChange={setIsPreviewOpen}
          project={project}
          lead={lead}
          siteVisit={siteVisit}
          lineItems={lineItems}
          subtotal={subtotal}
          discount={discount}
          finalPrice={finalPrice}
          validUntil={validUntil}
        />
      )}

      <Dialog open={isCloneDialogOpen} onOpenChange={setIsCloneDialogOpen}>
        <DialogContent className="max-w-md rounded-[32px] p-8">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold tracking-tight">Clone to Room</DialogTitle>
            <DialogDescription className="text-xs font-bold uppercase tracking-widest text-[#9498B8]">
              Select destination unit for the duplicated item
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 mt-6">
            {rooms.map((room) => (
              <button
                key={room}
                onClick={() => itemToClone && cloneItem(itemToClone, room)}
                className="flex items-center justify-between p-5 rounded-2xl border border-[#2A2D3E] bg-[#1A1D2B] hover:bg-zinc-900 hover:text-white transition-all group"
              >
                <div className="flex items-center gap-3">
                  <Layers className="w-4 h-4 text-slate-200 group-hover:text-white" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{room}</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <datalist id="material-options">
        <option value="MDF" />
        <option value="MR" />
        <option value="BWR_303" />
        <option value="BWP_710" />
        <option value="BWP_CENTURY" />
        <option value="FIXED" />
      </datalist>
    </PageContainer>
  );
}
