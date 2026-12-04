"use client";

import { useEffect, useState, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth/auth-client";
import {
  QuotationLineItem,
  Project,
  Quotation,
  Lead,
  SiteVisitDraft,
  QuotationMaterialDetail,
  QuotationWarrantyDetail,
} from "@/types";
import { Button } from "@polaris-frame/ui";
import { Input, Label } from "@/components/ui/core";
import {
  Plus,
  Trash,
  Eye,
  Layers,
  ChevronRight,
  Copy,
  Pencil,
  Briefcase,
  Star,
  FolderRoot,
  ChevronDown,
  X,
  Calendar,
} from "lucide-react";
import {
  INITIAL_PRICE_LIST,
  PriceListItem,
  MATERIAL_GRADES,
  UNIT_LABELS,
  getDisplayRate,
  getRateForMaterial,
} from "@/lib/prices";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { getClientComputedTotal, parseSpecsToFtIn } from "@/lib/quotation-utils";
import { QuotationPreviewDialog } from "@/components/quotations/quotation-preview-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "sonner";

// ─── Inline typeahead for item name ──────────────────────────────────────────
function ItemNameInput({
  value,
  onChange,
  priceList,
  onSelectMaster,
}: {
  value: string;
  onChange: (v: string) => void;
  priceList: PriceListItem[];
  onSelectMaster: (item: PriceListItem) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const suggestions =
    value.length > 0
      ? priceList.filter((p) => p.item.toLowerCase().includes(value.toLowerCase())).slice(0, 7)
      : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} className="relative w-full min-w-[180px]">
      <input
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onFocus={() => value.length > 0 && setOpen(true)}
        className="w-full bg-transparent border-none text-sm font-bold text-[#F0F2FA] placeholder:text-[#5C6080] focus:outline-none py-1"
        placeholder="Item name…"
      />
      {open && suggestions.length > 0 && (
        <div className="absolute top-full left-0 z-50 w-72 bg-[#13161F] border border-[#2A2D3E] shadow-2xl mt-1">
          {suggestions.map((item) => (
            <div
              key={item.id}
              className="px-4 py-3 hover:bg-[#212436] cursor-pointer flex items-center justify-between group"
              onMouseDown={(e) => {
                e.preventDefault();
                onSelectMaster(item);
                setOpen(false);
              }}
            >
              <div>
                <p className="text-[11px] font-black text-[#F0F2FA] uppercase tracking-tight">
                  {item.item}
                </p>
                <p className="text-[9px] text-[#5C6080] font-bold uppercase tracking-widest mt-0.5">
                  {UNIT_LABELS[item.unit as keyof typeof UNIT_LABELS] || item.unit} · ₹
                  {getDisplayRate(item).toLocaleString("en-IN")}
                  {item.materialRates ? " (MR Ply)" : ""}
                </p>
              </div>
              <Plus className="w-3.5 h-3.5 text-[#F05722] opacity-0 group-hover:opacity-100" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function NewQuotationPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const projectId = searchParams.get("projectId");
  const leadId = searchParams.get("leadId");
  const quotationIdParam = searchParams.get("id");
  const quotationIdRef = useRef<string | null>(quotationIdParam);
  const currentVersionRef = useRef<number>(1);
  const [autoSaveStatus, setAutoSaveStatus] = useState<"idle" | "saving" | "saved">("idle");

  const [projects, setProjects] = useState<Project[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState(projectId || "");
  const [selectedLeadId, setSelectedLeadId] = useState(leadId || "");
  const [projectSearch, setProjectSearch] = useState("");
  const { data: session } = useSession();
  const [isProjectMenuOpen, setIsProjectMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const [project, setProject] = useState<Project | null>(null);
  const [lead, setLead] = useState<Lead | null>(null);
  const [siteVisit, setSiteVisit] = useState<SiteVisitDraft | null>(null);
  const [lineItems, setLineItems] = useState<QuotationLineItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [validUntil, setValidUntil] = useState("");
  const [materialDetails, setMaterialDetails] = useState<QuotationMaterialDetail[]>([]);
  const [warrantyDetails, setWarrantyDetails] = useState<QuotationWarrantyDetail[]>([]);
  const [itemToClone, setItemToClone] = useState<QuotationLineItem | null>(null);
  const [isCloneDialogOpen, setIsCloneDialogOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [rooms, setRooms] = useState<string[]>(["LIVING ROOM"]);
  const [activeRoom, setActiveRoom] = useState("LIVING ROOM");
  const [priceList, setPriceList] = useState<PriceListItem[]>(INITIAL_PRICE_LIST);
  const [orgConfig, setOrgConfig] = useState<{
    termsConditions?: string;
    agreementText?: string;
    companyName?: string;
  } | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const [projRes, leadsRes, pricesRes, orgRes] = await Promise.all([
          fetch("/api/projects").then((r) => r.json()),
          fetch("/api/leads").then((r) => r.json()),
          fetch("/api/prices").then((r) => r.json()),
          fetch("/api/organization").then((r) => r.json()),
        ]);
        setProjects(projRes);
        setLeads(leadsRes);
        setPriceList(pricesRes);
        setOrgConfig(orgRes);

        if (!quotationIdParam) {
          setMaterialDetails(orgRes.masterMaterialDetails || []);
          setWarrantyDetails(orgRes.masterWarrantyDetails || []);
        }
      } catch (e) {
        console.error(e);
      }
    };
    load();

    if (quotationIdParam) {
      fetch(`/api/quotation/${quotationIdParam}`)
        .then((r) => r.json())
        .then((data: Quotation) => {
          setSelectedProjectId(data.projectId || "");
          setSelectedLeadId(data.leadId || "");
          setLineItems(data.lineItems);
          setDiscount(data.discount);
          setValidUntil(data.validUntil);
          setValidUntil(data.validUntil);
          const rawMatDetails = data.materialDetails as unknown;
          const parsedMaterialDetails = Array.isArray(rawMatDetails)
            ? (rawMatDetails as QuotationMaterialDetail[])
            : typeof rawMatDetails === "string"
              ? rawMatDetails
                  .split("\\n")
                  .filter(Boolean)
                  .map((line: string) => ({
                    id: crypto.randomUUID(),
                    material: line,
                    quality: "",
                    company: "",
                  }))
              : [];
          setMaterialDetails(parsedMaterialDetails);

          const rawWarDetails = data.warrantyDetails as unknown;
          const parsedWarrantyDetails = Array.isArray(rawWarDetails)
            ? (rawWarDetails as QuotationWarrantyDetail[])
            : typeof rawWarDetails === "string"
              ? rawWarDetails
                  .split("\\n")
                  .filter(Boolean)
                  .map((line: string) => ({
                    id: crypto.randomUUID(),
                    material: line,
                    warrantyPeriod: "",
                    condition: "",
                  }))
              : [];
          setWarrantyDetails(parsedWarrantyDetails);
          currentVersionRef.current = data.version ?? 1;
          const existingRooms = Array.from(
            new Set(data.lineItems.map((li) => li.roomName))
          ) as string[];
          if (existingRooms.length > 0) {
            setRooms(existingRooms);
            setActiveRoom(existingRooms[0]);
          }
        });
    }
  }, [quotationIdParam]);

  useEffect(() => {
    if (!selectedProjectId) return;
    fetch(`/api/projects/${selectedProjectId}`)
      .then((r) => r.json())
      .then((data) => {
        setProject(data);
        const d = new Date();
        d.setDate(d.getDate() + 30);
        setValidUntil(d.toISOString().split("T")[0]);
        if (data?.leadId) {
          fetch(`/api/leads/${data.leadId}`)
            .then((r) => r.json())
            .then((ld) => {
              setLead(ld);
              fetch(`/api/site-visit?leadId=${data.leadId}`)
                .then((r) => r.json())
                .then((sv) => {
                  if (Array.isArray(sv) && sv.length > 0) setSiteVisit(sv[sv.length - 1]);
                });
            });
        }
      });
  }, [selectedProjectId]);

  useEffect(() => {
    if (!selectedLeadId) return;
    fetch(`/api/leads/${selectedLeadId}`)
      .then((r) => r.json())
      .then((data) => {
        setLead(data);
        const d = new Date();
        d.setDate(d.getDate() + 30);
        setValidUntil(d.toISOString().split("T")[0]);
        fetch(`/api/site-visit?leadId=${selectedLeadId}`)
          .then((r) => r.json())
          .then((sv) => {
            if (Array.isArray(sv) && sv.length > 0) setSiteVisit(sv[sv.length - 1]);
          });
      });
  }, [selectedLeadId]);

  // ── handlers ──────────────────────────────────────────────────────────────

  const addCustomItem = (roomName?: string) => {
    setLineItems((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substr(2, 9),
        roomName: roomName || activeRoom,
        item: "",
        size: "",
        material: "",
        quantity: 1,
        amount: 0,
      },
    ]);
  };

  const updateItem = (id: string, updates: Partial<QuotationLineItem>) => {
    setLineItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, ...updates };
        // Re-calculate rate when material grade changes for a master-list item
        if (updates.material !== undefined) {
          const master = priceList.find((p) => p.item === updated.item);
          if (master?.materialRates) {
            const vendorRate = getRateForMaterial(master, updates.material);
            updated.amount = master.profitMargin
              ? Math.round(vendorRate * (1 + master.profitMargin / 100))
              : vendorRate;
            updated.profitAmount = 0;
          }
        }
        return updated;
      })
    );
  };

  const updateItemName = (id: string, name: string) => {
    setLineItems((prev) => prev.map((it) => (it.id === id ? { ...it, item: name } : it)));
  };

  const selectMasterForItem = (id: string, master: PriceListItem) => {
    // Default to MR_PLY for carpentry items, otherwise use baseRate
    const defaultGrade = master.materialRates ? "MR_PLY" : undefined;
    const vendorRate = getRateForMaterial(master, defaultGrade);
    // Bake profit margin into amount so the displayed rate is the client-facing rate
    const clientRate = master.profitMargin
      ? Math.round(vendorRate * (1 + master.profitMargin / 100))
      : vendorRate;
    setLineItems((prev) =>
      prev.map((it) =>
        it.id === id
          ? {
              ...it,
              item: master.item,
              material: defaultGrade || "",
              amount: clientRate,
              profitAmount: 0,
            }
          : it
      )
    );
  };

  const removeItem = (id: string) => setLineItems((prev) => prev.filter((it) => it.id !== id));

  const cloneItem = (item: QuotationLineItem, targetRoom?: string) => {
    setLineItems((prev) => [
      ...prev,
      {
        ...item,
        id: Math.random().toString(36).substr(2, 9),
        roomName: targetRoom || item.roomName,
      },
    ]);
    toast.success(`Copied to ${targetRoom || item.roomName}`);
    setIsCloneDialogOpen(false);
    setItemToClone(null);
  };

  const addRoom = () => {
    const name = prompt("Enter room name (e.g. Master Bedroom):");
    if (name && !rooms.includes(name.toUpperCase())) {
      const up = name.toUpperCase();
      setRooms((prev) => [...prev, up]);
      setActiveRoom(up);
    }
  };

  const renameRoom = (old: string) => {
    const next = prompt(`Rename "${old}" to:`, old);
    if (!next) return;
    const up = next.toUpperCase();
    if (up === old) return;
    if (rooms.includes(up)) {
      toast.error("A room with this name already exists.");
      return;
    }
    setRooms((prev) => prev.map((r) => (r === old ? up : r)));
    setLineItems((prev) => prev.map((li) => (li.roomName === old ? { ...li, roomName: up } : li)));
    if (activeRoom === old) setActiveRoom(up);
    toast.success(`Renamed to ${up}`);
  };

  const removeRoom = (roomName: string) => {
    if (!confirm(`Remove ${roomName} and all its items?`)) return;
    setLineItems((prev) => prev.filter((li) => li.roomName !== roomName));
    const next = rooms.filter((r) => r !== roomName);
    setRooms(next);
    if (activeRoom === roomName) setActiveRoom(next[0] || "");
  };

  // ── totals ─────────────────────────────────────────────────────────────────
  const subtotal = lineItems.reduce((s, it) => s + getClientComputedTotal(it), 0);
  const finalPrice = Math.max(0, subtotal - discount);

  // ── save ───────────────────────────────────────────────────────────────────
  const saveQuotation = async () => {
    if (!selectedProjectId && !selectedLeadId) {
      toast.error("Select a project or lead first.");
      setIsProjectMenuOpen(true);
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
          materialDetails,
          warrantyDetails,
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
        router.push(
          selectedProjectId ? `/projects/${selectedProjectId}` : `/leads/${selectedLeadId}`
        );
      }
    } catch (e) {
      console.error(e);
      toast.error("Save failed.");
    } finally {
      setIsSaving(false);
    }
  };

  // auto-save
  useEffect(() => {
    if (lineItems.length === 0 || (!selectedProjectId && !selectedLeadId)) return;
    const timer = setTimeout(async () => {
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
            materialDetails,
            warrantyDetails,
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
      } catch {
        setAutoSaveStatus("idle");
      }
    }, 2500);
    return () => clearTimeout(timer);
  }, [
    lineItems,
    discount,
    validUntil,
    selectedProjectId,
    selectedLeadId,
    subtotal,
    finalPrice,
    materialDetails,
    warrantyDetails,
  ]);

  // ── derived ────────────────────────────────────────────────────────────────
  const activeItems = lineItems.filter((li) => li.roomName === activeRoom);
  const selectedLabel =
    projects.find((p) => p.id === selectedProjectId)?.name ||
    leads.find((l) => l.id === selectedLeadId)?.name ||
    null;

  const filteredProjects = projects.filter((p) =>
    p.name.toLowerCase().includes(projectSearch.toLowerCase())
  );
  const filteredLeads = leads.filter((l) =>
    l.name.toLowerCase().includes(projectSearch.toLowerCase())
  );

  // ── render ─────────────────────────────────────────────────────────────────
  return (
    <PageContainer className="px-4 md:px-8 py-8 md:py-10 pb-40">
      {/* ── Page header ── */}
      <PageHeader
        title="Create Quotation"
        description="Build itemised estimates for your projects."
        actions={
          <div className="flex items-center gap-3">
            {autoSaveStatus === "saving" && (
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8] animate-pulse">
                Saving…
              </span>
            )}
            {autoSaveStatus === "saved" && (
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#4ADE80]">
                ✓ Saved
              </span>
            )}
            <Button variant="secondary" className="px-6 font-bold" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              className="px-6 font-bold gap-2"
              onClick={() => setIsPreviewOpen(true)}
              disabled={lineItems.length === 0}
            >
              <Eye className="w-4 h-4" /> Preview
            </Button>
            <Button
              className="bg-[#F05722] text-white font-black uppercase tracking-[0.12em] px-8"
              onClick={saveQuotation}
              disabled={isSaving}
            >
              {isSaving ? "Saving…" : "Save & Close"}
            </Button>
          </div>
        }
      />

      {/* ── Step 1: Project / Lead selector ── */}
      <div className="mb-8">
        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#F05722] mb-3">
          Step 1 — Select Project or Lead
        </p>
        <div className="relative">
          {selectedLabel ? (
            /* Selected state */
            <div className="flex items-center justify-between bg-[#1A1D2B] border border-[#F05722]/40 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-[#F05722]/10 border border-[#F05722]/30 flex items-center justify-center">
                  <FolderRoot className="w-4 h-4 text-[#F05722]" />
                </div>
                <div>
                  <p className="text-sm font-black uppercase tracking-[0.1em] text-[#F0F2FA]">
                    {selectedLabel}
                  </p>
                  <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-0.5">
                    {selectedProjectId ? "Project" : "Lead"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedProjectId("");
                  setSelectedLeadId("");
                  setIsProjectMenuOpen(true);
                }}
                className="text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] hover:text-[#F05722] transition-colors flex items-center gap-1.5"
              >
                Change <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            /* Unselected — prominent CTA */
            <button
              onClick={() => setIsProjectMenuOpen(true)}
              className="w-full flex items-center gap-4 bg-[#1A1D2B] border-2 border-dashed border-[#F05722]/30 hover:border-[#F05722]/60 px-6 py-5 transition-all group"
            >
              <div className="w-10 h-10 bg-[#F05722]/10 border border-[#F05722]/20 flex items-center justify-center shrink-0">
                <FolderRoot className="w-5 h-5 text-[#F05722]" />
              </div>
              <div className="text-left">
                <p className="text-sm font-black text-[#F0F2FA]">Select a Project or Lead</p>
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#5C6080] mt-0.5">
                  Required before adding items
                </p>
              </div>
              <ChevronDown className="w-4 h-4 text-[#5C6080] ml-auto group-hover:text-[#F05722] transition-colors" />
            </button>
          )}

          {/* Dropdown */}
          {isProjectMenuOpen && (
            <div className="absolute top-full left-0 w-full md:w-[480px] bg-[#13161F] border border-[#2A2D3E] z-50 shadow-2xl mt-1">
              <div className="p-4 border-b border-[#2A2D3E] flex items-center gap-3">
                <Input
                  placeholder="Search projects or leads…"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  autoFocus
                  className="h-9 text-xs"
                />
                <button
                  onClick={() => setIsProjectMenuOpen(false)}
                  className="text-[#5C6080] hover:text-[#F0F2FA] shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="max-h-[320px] overflow-y-auto">
                {filteredProjects.length > 0 && (
                  <div>
                    <p className="px-4 py-2 text-[9px] font-black uppercase tracking-[0.25em] text-[#5C6080] border-b border-[#2A2D3E]">
                      Projects
                    </p>
                    {filteredProjects.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          setSelectedProjectId(p.id);
                          setSelectedLeadId("");
                          setIsProjectMenuOpen(false);
                          setProjectSearch("");
                        }}
                        className="px-5 py-3.5 hover:bg-[#212436] cursor-pointer flex items-center justify-between group border-b border-[#2A2D3E]/50"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 bg-[#212436] flex items-center justify-center shrink-0">
                            <Briefcase className="w-3.5 h-3.5 text-[#9498B8]" />
                          </div>
                          <p className="text-xs font-black uppercase tracking-tight text-[#F0F2FA]">
                            {p.name}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#5C6080] opacity-0 group-hover:opacity-100" />
                      </div>
                    ))}
                  </div>
                )}
                {filteredLeads.length > 0 && (
                  <div>
                    <p className="px-4 py-2 text-[9px] font-black uppercase tracking-[0.25em] text-[#5C6080] border-b border-[#2A2D3E]">
                      Leads
                    </p>
                    {filteredLeads.map((l) => (
                      <div
                        key={l.id}
                        onClick={() => {
                          setSelectedLeadId(l.id);
                          setSelectedProjectId("");
                          setIsProjectMenuOpen(false);
                          setProjectSearch("");
                        }}
                        className="px-5 py-3.5 hover:bg-[#212436] cursor-pointer flex items-center justify-between group border-b border-[#2A2D3E]/50"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 bg-[#212436] flex items-center justify-center shrink-0">
                            <Star className="w-3.5 h-3.5 text-[#F05722]" />
                          </div>
                          <p className="text-xs font-black uppercase tracking-tight text-[#F0F2FA]">
                            {l.name}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#5C6080] opacity-0 group-hover:opacity-100" />
                      </div>
                    ))}
                  </div>
                )}
                {filteredProjects.length === 0 && filteredLeads.length === 0 && (
                  <p className="text-center text-sm text-[#5C6080] py-10">No results found</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Step 2: Rooms + line items ── */}
      <div>
        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#F05722] mb-3">
          Step 2 — Add Items by Room
        </p>

        {/* Room tabs */}
        <div className="flex items-center gap-0 border-b border-[#2A2D3E] mb-0 overflow-x-auto">
          {rooms.map((room) => (
            <div
              key={room}
              className={cn(
                "group flex items-center gap-2 px-5 py-3 cursor-pointer border-b-2 transition-all whitespace-nowrap shrink-0",
                activeRoom === room
                  ? "border-b-[#F05722] text-[#F0F2FA]"
                  : "border-b-transparent text-[#5C6080] hover:text-[#9498B8]"
              )}
              onClick={() => setActiveRoom(room)}
            >
              <Layers
                className={cn(
                  "w-3.5 h-3.5 shrink-0",
                  activeRoom === room ? "text-[#F05722]" : "text-[#5C6080]"
                )}
              />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">{room}</span>
              <span
                className={cn(
                  "text-[9px] font-bold ml-1",
                  activeRoom === room ? "text-[#9498B8]" : "text-[#2A2D3E]"
                )}
              >
                {lineItems.filter((li) => li.roomName === room).length}
              </span>
              {/* rename / remove on hover */}
              <div className="hidden group-hover:flex items-center gap-1 ml-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    renameRoom(room);
                  }}
                  className="text-[#5C6080] hover:text-[#F0F2FA] transition-colors"
                >
                  <Pencil className="w-2.5 h-2.5" />
                </button>
                {rooms.length > 1 && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeRoom(room);
                    }}
                    className="text-[#5C6080] hover:text-rose-500 transition-colors"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
          <button
            onClick={addRoom}
            className="flex items-center gap-1.5 px-5 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-[#5C6080] hover:text-[#F05722] transition-colors shrink-0 border-b-2 border-b-transparent"
          >
            <Plus className="w-3.5 h-3.5" /> Add Room
          </button>
        </div>

        {/* Line items table */}
        <div className="border border-t-0 border-[#2A2D3E] bg-[#0D0F1A]">
          {activeItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <div className="w-16 h-16 border border-dashed border-[#2A2D3E] flex items-center justify-center">
                <Plus className="w-6 h-6 text-[#2A2D3E]" />
              </div>
              <div className="text-center">
                <p className="text-sm font-black text-[#5C6080]">No items in {activeRoom}</p>
                <p className="text-xs text-[#3A3D52] mt-1">
                  Start typing below or click &quot;Add Item&quot; to begin
                </p>
              </div>
            </div>
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#2A2D3E] bg-[#13161F]">
                  <th className="px-6 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[32%]">
                    Item Description
                  </th>
                  <th className="px-4 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[10%]">
                    Material
                  </th>
                  <th className="px-4 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[13%]">
                    Size (L×W)
                  </th>
                  <th className="px-4 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[8%] text-center">
                    Qty
                  </th>
                  <th className="px-4 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[12%] text-right">
                    Unit Rate
                  </th>
                  <th className="px-4 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[12%] text-right">
                    Total
                  </th>
                  <th className="w-[10%]" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1D2B]">
                {activeItems.map((item) => (
                  <tr key={item.id} className="group hover:bg-[#1A1D2B]/60 transition-colors">
                    {/* Item name with typeahead */}
                    <td className="px-6 py-3">
                      <ItemNameInput
                        value={item.item || ""}
                        onChange={(v) => updateItemName(item.id, v)}
                        priceList={priceList}
                        onSelectMaster={(master) => selectMasterForItem(item.id, master)}
                      />
                    </td>
                    {/* Material — dropdown if from master list, free text otherwise */}
                    <td className="px-4 py-3">
                      {priceList.find((p) => p.item === item.item)?.materialRates ? (
                        <select
                          value={item.material || "MR_PLY"}
                          onChange={(e) => updateItem(item.id, { material: e.target.value })}
                          className="w-full bg-transparent border-none text-xs font-black uppercase text-[#9498B8] focus:outline-none cursor-pointer"
                        >
                          {MATERIAL_GRADES.map((g) => (
                            <option key={g.value} value={g.value} className="bg-[#1A1D2B]">
                              {g.shortLabel}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          value={item.material || ""}
                          onChange={(e) => updateItem(item.id, { material: e.target.value })}
                          className="w-full bg-transparent border-none text-xs font-black uppercase text-[#9498B8] placeholder:text-[#3A3D52] focus:outline-none"
                          placeholder="Material"
                        />
                      )}
                    </td>
                    {/* Size / Dimensions */}
                    <td className="px-4 py-3">
                      {(() => {
                        const { area, preview } = parseSpecsToFtIn(item.size || "");
                        const hasArea = item.size && area > 1;
                        return (
                          <div className="flex flex-col gap-0.5">
                            <input
                              value={item.size || ""}
                              onChange={(e) => updateItem(item.id, { size: e.target.value })}
                              className="w-full bg-transparent border-none text-xs font-mono font-black text-[#F0F2FA] placeholder:text-[#3A3D52] focus:outline-none"
                              placeholder="e.g. 10x12"
                            />
                            {hasArea && (
                              <span className="text-[9px] text-[#5C6080] font-bold leading-none">
                                {preview} · {area.toFixed(1)} sqft
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    {/* Qty */}
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        value={item.quantity === 0 ? 0 : item.quantity || ""}
                        onChange={(e) => {
                          const v = e.target.value;
                          updateItem(item.id, {
                            quantity: v === "" ? ("" as unknown as number) : parseInt(v),
                          });
                        }}
                        className="w-full bg-transparent border-none text-sm font-black text-center text-[#F0F2FA] placeholder:text-[#3A3D52] focus:outline-none"
                      />
                    </td>
                    {/* Rate */}
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <span className="text-[9px] text-[#5C6080] font-bold">Rs.</span>
                        <input
                          type="number"
                          value={item.amount === 0 ? 0 : item.amount || ""}
                          onChange={(e) => {
                            const v = e.target.value;
                            updateItem(item.id, {
                              amount: v === "" ? ("" as unknown as number) : parseFloat(v),
                            });
                          }}
                          onBlur={(e) => {
                            if (e.target.value === "") updateItem(item.id, { amount: 0 });
                          }}
                          className="w-20 bg-transparent border-none text-xs font-mono font-black text-right text-[#F0F2FA] focus:outline-none"
                        />
                      </div>
                    </td>
                    {/* Total */}
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm font-black font-mono text-[#F0F2FA]">
                        Rs.
                        {getClientComputedTotal(item).toLocaleString(undefined, {
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </td>
                    {/* Actions */}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setItemToClone(item);
                            setIsCloneDialogOpen(true);
                          }}
                          className="text-[#5C6080] hover:text-[#F0F2FA] transition-colors"
                          title="Copy to another room"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-[#5C6080] hover:text-rose-500 transition-colors"
                          title="Delete"
                        >
                          <Trash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {/* Add item row */}
          <div className="border-t border-[#2A2D3E] px-6 py-3 flex items-center gap-3">
            <button
              onClick={() => addCustomItem(activeRoom)}
              className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#5C6080] hover:text-[#F05722] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Item to {activeRoom}
            </button>
            {activeItems.length > 0 && (
              <span className="ml-auto text-[10px] font-black uppercase tracking-[0.1em] text-[#5C6080]">
                Room total:{" "}
                <span className="text-[#F0F2FA]">
                  Rs.
                  {activeItems
                    .reduce((s, it) => s + getClientComputedTotal(it), 0)
                    .toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* ── Preview dialog ── */}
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
          materialDetails={materialDetails}
          warrantyDetails={warrantyDetails}
          orgConfig={orgConfig}
          preparedBy={session?.user?.name || "Unknown"}
        />
      )}

      {/* ── Clone dialog ── */}
      <Dialog open={isCloneDialogOpen} onOpenChange={setIsCloneDialogOpen}>
        <DialogContent className="max-w-md p-8">
          <DialogHeader>
            <DialogTitle className="text-xl font-black tracking-[-0.02em]">
              Copy to Room
            </DialogTitle>
            <DialogDescription className="text-xs font-bold uppercase tracking-widest text-[#9498B8]">
              Select the destination room
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2 mt-6">
            {rooms.map((room) => (
              <button
                key={room}
                onClick={() => itemToClone && cloneItem(itemToClone, room)}
                className="flex items-center justify-between px-5 py-4 border border-[#2A2D3E] bg-[#1A1D2B] hover:bg-[#212436] hover:border-[#F05722] transition-all group"
              >
                <div className="flex items-center gap-3">
                  <Layers className="w-4 h-4 text-[#5C6080] group-hover:text-[#F05722]" />
                  <span className="text-[10px] font-black uppercase tracking-widest">{room}</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all" />
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Step 3: Material Details ── */}
      <div className="mt-8 mb-12">
        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#F05722] mb-3">
          Step 3 — Material Details (End of File)
        </p>
        <div className="border border-[#2A2D3E] bg-[#0D0F1A]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#2A2D3E] bg-[#13161F]">
                <th className="px-6 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[10%] text-center">
                  Sl.
                </th>
                <th className="px-4 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[35%]">
                  Material
                </th>
                <th className="px-4 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[25%]">
                  Quality
                </th>
                <th className="px-4 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[20%]">
                  Company
                </th>
                <th className="w-[10%]" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1D2B]">
              {materialDetails.map((detail, index) => (
                <tr key={detail.id} className="group hover:bg-[#1A1D2B]/60 transition-colors">
                  <td className="px-6 py-3 text-xs font-bold text-[#F0F2FA] text-center">
                    {index + 1}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      value={detail.material}
                      onChange={(e) => {
                        const newDetails = [...materialDetails];
                        newDetails[index].material = e.target.value;
                        setMaterialDetails(newDetails);
                      }}
                      className="w-full bg-transparent border-none text-xs font-bold text-[#F0F2FA] placeholder:text-[#5C6080] focus:outline-none py-1"
                      placeholder="e.g. PLYWOOD"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      value={detail.quality}
                      onChange={(e) => {
                        const newDetails = [...materialDetails];
                        newDetails[index].quality = e.target.value;
                        setMaterialDetails(newDetails);
                      }}
                      className="w-full bg-transparent border-none text-xs font-bold text-[#F0F2FA] placeholder:text-[#5C6080] focus:outline-none py-1"
                      placeholder="e.g. BWP 710"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      value={detail.company}
                      onChange={(e) => {
                        const newDetails = [...materialDetails];
                        newDetails[index].company = e.target.value;
                        setMaterialDetails(newDetails);
                      }}
                      className="w-full bg-transparent border-none text-xs font-bold text-[#F0F2FA] placeholder:text-[#5C6080] focus:outline-none py-1"
                      placeholder="e.g. ROYAL PRIME"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() =>
                        setMaterialDetails(materialDetails.filter((d) => d.id !== detail.id))
                      }
                      className="opacity-0 group-hover:opacity-100 p-1.5 text-[#5C6080] hover:text-rose-500 hover:bg-rose-500/10 rounded transition-all inline-flex"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-[#2A2D3E] bg-[#13161F] p-4">
            <button
              onClick={() =>
                setMaterialDetails([
                  ...materialDetails,
                  { id: crypto.randomUUID(), material: "", quality: "", company: "" },
                ])
              }
              className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[#5C6080] hover:text-[#F05722] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Material Detail
            </button>
          </div>
        </div>
      </div>

      {/* ── Step 4: Warranty Details ── */}
      <div className="mt-8 mb-24">
        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-[#F05722] mb-3">
          Step 4 — Warranty Details (End of File)
        </p>
        <div className="border border-[#2A2D3E] bg-[#0D0F1A]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#2A2D3E] bg-[#13161F]">
                <th className="px-6 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[10%] text-center">
                  Sl.
                </th>
                <th className="px-4 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[40%]">
                  Material
                </th>
                <th className="px-4 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[20%]">
                  Warranty Period
                </th>
                <th className="px-4 py-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080] w-[20%]">
                  Condition
                </th>
                <th className="w-[10%]" />
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1D2B]">
              {warrantyDetails.map((detail, index) => (
                <tr key={detail.id} className="group hover:bg-[#1A1D2B]/60 transition-colors">
                  <td className="px-6 py-3 text-xs font-bold text-[#F0F2FA] text-center">
                    {index + 1}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      value={detail.material}
                      onChange={(e) => {
                        const newDetails = [...warrantyDetails];
                        newDetails[index].material = e.target.value;
                        setWarrantyDetails(newDetails);
                      }}
                      className="w-full bg-transparent border-none text-xs font-bold text-[#F0F2FA] placeholder:text-[#5C6080] focus:outline-none py-1"
                      placeholder="e.g. PLYWOOD"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      value={detail.warrantyPeriod}
                      onChange={(e) => {
                        const newDetails = [...warrantyDetails];
                        newDetails[index].warrantyPeriod = e.target.value;
                        setWarrantyDetails(newDetails);
                      }}
                      className="w-full bg-transparent border-none text-xs font-bold text-[#F0F2FA] placeholder:text-[#5C6080] focus:outline-none py-1"
                      placeholder="e.g. 10 YEARS"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      value={detail.condition}
                      onChange={(e) => {
                        const newDetails = [...warrantyDetails];
                        newDetails[index].condition = e.target.value;
                        setWarrantyDetails(newDetails);
                      }}
                      className="w-full bg-transparent border-none text-xs font-bold text-[#F0F2FA] placeholder:text-[#5C6080] focus:outline-none py-1"
                      placeholder="e.g. MANUFACTURER"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() =>
                        setWarrantyDetails(warrantyDetails.filter((d) => d.id !== detail.id))
                      }
                      className="opacity-0 group-hover:opacity-100 p-1.5 text-[#5C6080] hover:text-rose-500 hover:bg-rose-500/10 rounded transition-all inline-flex"
                    >
                      <Trash className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-[#2A2D3E] bg-[#13161F] p-4">
            <button
              onClick={() =>
                setWarrantyDetails([
                  ...warrantyDetails,
                  { id: crypto.randomUUID(), material: "", warrantyPeriod: "", condition: "" },
                ])
              }
              className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-[#5C6080] hover:text-[#F05722] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> Add Warranty Detail
            </button>
          </div>
        </div>
      </div>

      <datalist id="material-options">
        <option value="MDF" />
        <option value="MR" />
        <option value="BWR_303" />
        <option value="BWP_710" />
        <option value="BWP_CENTURY" />
        <option value="FIXED" />
      </datalist>

      {/* ── Sticky summary footer ── */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#0D0F1A] border-t-2 border-[#F05722]/20">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex flex-wrap items-center gap-6">
          {/* Valid until */}
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4 h-4 text-[#5C6080]" />
            <Label className="text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080]">
              Valid Until
            </Label>
            <Input
              type="date"
              value={validUntil}
              onChange={(e) => setValidUntil(e.target.value)}
              className="h-8 w-36 text-xs border-[#2A2D3E] bg-[#1A1D2B]"
            />
          </div>

          <div className="h-6 w-px bg-[#2A2D3E]" />

          {/* Subtotal */}
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080]">
              Subtotal
            </span>
            <span className="text-sm font-black font-mono text-[#F0F2FA]">
              Rs.{subtotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          </div>

          {/* Discount */}
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080]">
              Discount
            </span>
            <div className="flex items-center gap-1">
              <span className="text-[9px] text-[#5C6080] font-bold">Rs.</span>
              <Input
                type="number"
                value={discount === 0 ? 0 : discount || ""}
                onChange={(e) => {
                  const v = e.target.value;
                  setDiscount(v === "" ? ("" as unknown as number) : parseFloat(v));
                }}
                onBlur={(e) => {
                  if (e.target.value === "") setDiscount(0);
                }}
                className="h-8 w-24 text-right text-xs font-mono font-bold border-[#2A2D3E] bg-[#1A1D2B]"
              />
            </div>
          </div>

          {/* Final price */}
          <div className="flex items-center gap-3 ml-auto">
            <div className="text-right">
              <p className="text-[9px] font-black uppercase tracking-[0.25em] text-[#5C6080]">
                Final Price
              </p>
              <p className="text-2xl font-black font-mono tracking-tighter text-[#F0F2FA] leading-tight">
                Rs.{finalPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="h-10 w-px bg-[#2A2D3E]" />
            <Button
              className="bg-[#F05722] text-white font-black uppercase tracking-[0.12em] h-12 px-8"
              onClick={saveQuotation}
              disabled={isSaving}
            >
              {isSaving ? "Saving…" : "Save & Close"}
            </Button>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
