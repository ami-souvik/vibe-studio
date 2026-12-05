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
import {
  Badge,
  Button,
  Card,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  PageLayout,
  Skeleton,
  Table,
  TableBody,
  TableCard,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@polaris-frame/ui";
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
import { getClientComputedTotal, parseSpecsToFtIn } from "@/lib/quotation-utils";
import { QuotationPreviewDialog } from "@/components/quotations/quotation-preview-dialog";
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
        className="w-full border-none bg-transparent py-1 text-sm font-semibold text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
        placeholder="Item name…"
      />
      {open && suggestions.length > 0 && (
        <div className="absolute left-0 top-full z-50 mt-1 w-72 overflow-hidden rounded-xl border border-black/10 bg-white shadow-xl">
          {suggestions.map((item) => (
            <div
              key={item.id}
              className="group flex cursor-pointer items-center justify-between px-4 py-2.5 transition-colors hover:bg-[#f7f7f7]"
              onMouseDown={(e) => {
                e.preventDefault();
                onSelectMaster(item);
                setOpen(false);
              }}
            >
              <div>
                <p className="text-xs font-semibold text-[#101010]">{item.item}</p>
                <p className="mt-0.5 text-[11px] text-[#616161]">
                  {UNIT_LABELS[item.unit as keyof typeof UNIT_LABELS] || item.unit} · ₹
                  {getDisplayRate(item).toLocaleString("en-IN")}
                  {item.materialRates ? " (MR Ply)" : ""}
                </p>
              </div>
              <Plus className="h-3.5 w-3.5 text-[#101010] opacity-0 transition-opacity group-hover:opacity-100" />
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
  const cloneIdParam = searchParams.get("cloneId");
  const isCloneMode = !quotationIdParam && Boolean(cloneIdParam);

  const quotationIdRef = useRef<string | null>(quotationIdParam);
  const currentVersionRef = useRef<number>(1);
  const initialVersionRef = useRef<number>(1);
  const loadedSourceIdRef = useRef<string | null>(null);
  const hasUserEditedRef = useRef<boolean>(false);
  const inFlightSaveRef = useRef<Promise<number> | null>(null);

  const [autoSaveStatus, setAutoSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [isHydratingSource, setIsHydratingSource] = useState<boolean>(
    Boolean(quotationIdParam || cloneIdParam)
  );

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
          fetch("/api/projects").then((r) => (r.ok ? r.json() : [])),
          fetch("/api/leads").then((r) => (r.ok ? r.json() : [])),
          fetch("/api/prices").then((r) => (r.ok ? r.json() : INITIAL_PRICE_LIST)),
          fetch("/api/organization").then(
            (
              r
            ): Promise<{
              termsConditions?: string;
              agreementText?: string;
              companyName?: string;
              masterMaterialDetails?: QuotationMaterialDetail[];
              masterWarrantyDetails?: QuotationWarrantyDetail[];
            } | null> => (r.ok ? r.json() : Promise.resolve(null))
          ),
        ]);
        setProjects(Array.isArray(projRes) ? projRes : []);
        setLeads(Array.isArray(leadsRes) ? leadsRes : []);
        setPriceList(Array.isArray(pricesRes) ? pricesRes : INITIAL_PRICE_LIST);
        setOrgConfig(orgRes || null);

        if (!quotationIdParam && !cloneIdParam) {
          setMaterialDetails(orgRes?.masterMaterialDetails || []);
          setWarrantyDetails(orgRes?.masterWarrantyDetails || []);
        }
      } catch (e) {
        console.error(e);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const sourceQuotationId = quotationIdParam || cloneIdParam;
    if (!sourceQuotationId) {
      setIsHydratingSource(false);
      return;
    }
    if (loadedSourceIdRef.current === sourceQuotationId) {
      setIsHydratingSource(false);
      return;
    }

    const cloning = !quotationIdParam && Boolean(cloneIdParam);
    if (cloning) {
      quotationIdRef.current = null;
    } else if (quotationIdParam) {
      quotationIdRef.current = quotationIdParam;
    }

    let cancelled = false;
    setIsHydratingSource(true);

    fetch(`/api/quotation/${sourceQuotationId}`)
      .then(async (r) => {
        if (!r.ok) throw new Error("Failed to load quotation");
        return r.json() as Promise<Quotation>;
      })
      .then((data) => {
        if (cancelled) return;

        loadedSourceIdRef.current = sourceQuotationId;
        hasUserEditedRef.current = false;
        setSelectedProjectId(data.projectId || "");
        setSelectedLeadId(data.leadId || "");

        const rawItems = Array.isArray(data.lineItems) ? data.lineItems : [];
        const hydratedItems: QuotationLineItem[] = rawItems.map((li) => ({
          id: cloning ? crypto.randomUUID() : li.id || crypto.randomUUID(),
          roomName: li.roomName || "LIVING ROOM",
          item: li.item || "",
          size: li.size || "",
          material: li.material || "",
          details: li.details || "",
          quantity: li.quantity ?? "",
          amount: Number(li.amount ?? 0) || 0,
          ...(li.profitAmount != null ? { profitAmount: Number(li.profitAmount) || 0 } : {}),
        }));
        setLineItems(hydratedItems);
        setDiscount(Number(data.discount ?? 0) || 0);
        setValidUntil(data.validUntil ? String(data.validUntil).split("T")[0] : "");

        const rawMatDetails = data.materialDetails as unknown;
        const parsedMaterialDetails: QuotationMaterialDetail[] = Array.isArray(rawMatDetails)
          ? rawMatDetails.map((d) => ({
              id: cloning ? crypto.randomUUID() : d?.id || crypto.randomUUID(),
              material: d?.material || "",
              quality: d?.quality || "",
              company: d?.company || "",
            }))
          : typeof rawMatDetails === "string"
            ? rawMatDetails
                .split(/\\n|\r?\n/)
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
        const parsedWarrantyDetails: QuotationWarrantyDetail[] = Array.isArray(rawWarDetails)
          ? rawWarDetails.map((d) => ({
              id: cloning ? crypto.randomUUID() : d?.id || crypto.randomUUID(),
              material: d?.material || "",
              warrantyPeriod: d?.warrantyPeriod || "",
              condition: d?.condition || "",
            }))
          : typeof rawWarDetails === "string"
            ? rawWarDetails
                .split(/\\n|\r?\n/)
                .filter(Boolean)
                .map((line: string) => ({
                  id: crypto.randomUUID(),
                  material: line,
                  warrantyPeriod: "",
                  condition: "",
                }))
            : [];
        setWarrantyDetails(parsedWarrantyDetails);

        const baseVersion = Number(data.version) || 1;
        if (cloning) {
          initialVersionRef.current = baseVersion + 1;
          currentVersionRef.current = baseVersion + 1;
        } else {
          currentVersionRef.current = baseVersion;
        }

        const existingRooms = Array.from(
          new Set(hydratedItems.map((li) => li.roomName).filter(Boolean))
        );
        if (existingRooms.length > 0) {
          setRooms(existingRooms);
          setActiveRoom(existingRooms[0]);
        }
      })
      .catch((e) => {
        console.error(e);
        if (!cancelled) {
          toast.error(
            cloning ? "Failed to load quotation for cloning." : "Failed to load quotation."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsHydratingSource(false);
      });

    return () => {
      cancelled = true;
    };
  }, [quotationIdParam, cloneIdParam]);

  useEffect(() => {
    if (!selectedProjectId) return;
    fetch(`/api/projects/${selectedProjectId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setProject(data);
        const d = new Date();
        d.setDate(d.getDate() + 30);
        const defaultValidUntil = d.toISOString().split("T")[0];
        setValidUntil((prev) => prev || defaultValidUntil);
        if (data?.leadId) {
          fetch(`/api/leads/${data.leadId}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((ld) => {
              if (!ld) return;
              setLead(ld);
              fetch(`/api/site-visit?leadId=${data.leadId}`)
                .then((r) => (r.ok ? r.json() : []))
                .then((sv) => {
                  if (Array.isArray(sv) && sv.length > 0) setSiteVisit(sv[sv.length - 1]);
                });
            });
        }
      })
      .catch((e) => console.error(e));
  }, [selectedProjectId]);

  useEffect(() => {
    if (!selectedLeadId) return;
    fetch(`/api/leads/${selectedLeadId}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setLead(data);
        const d = new Date();
        d.setDate(d.getDate() + 30);
        const defaultValidUntil = d.toISOString().split("T")[0];
        setValidUntil((prev) => prev || defaultValidUntil);
        fetch(`/api/site-visit?leadId=${selectedLeadId}`)
          .then((r) => (r.ok ? r.json() : []))
          .then((sv) => {
            if (Array.isArray(sv) && sv.length > 0) setSiteVisit(sv[sv.length - 1]);
          });
      })
      .catch((e) => console.error(e));
  }, [selectedLeadId]);

  // ── handlers ──────────────────────────────────────────────────────────────

  const addCustomItem = (roomName?: string) => {
    hasUserEditedRef.current = true;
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
    hasUserEditedRef.current = true;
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
    hasUserEditedRef.current = true;
    setLineItems((prev) => prev.map((it) => (it.id === id ? { ...it, item: name } : it)));
  };

  const selectMasterForItem = (id: string, master: PriceListItem) => {
    hasUserEditedRef.current = true;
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

  const removeItem = (id: string) => {
    hasUserEditedRef.current = true;
    setLineItems((prev) => prev.filter((it) => it.id !== id));
  };

  const cloneItem = (item: QuotationLineItem, targetRoom?: string) => {
    hasUserEditedRef.current = true;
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
      hasUserEditedRef.current = true;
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
    hasUserEditedRef.current = true;
    setRooms((prev) => prev.map((r) => (r === old ? up : r)));
    setLineItems((prev) => prev.map((li) => (li.roomName === old ? { ...li, roomName: up } : li)));
    if (activeRoom === old) setActiveRoom(up);
    toast.success(`Renamed to ${up}`);
  };

  const removeRoom = (roomName: string) => {
    if (!confirm(`Remove ${roomName} and all its items?`)) return;
    hasUserEditedRef.current = true;
    setLineItems((prev) => prev.filter((li) => li.roomName !== roomName));
    const next = rooms.filter((r) => r !== roomName);
    setRooms(next);
    if (activeRoom === roomName) setActiveRoom(next[0] || "");
  };

  // ── totals ─────────────────────────────────────────────────────────────────
  const subtotal = lineItems.reduce((s, it) => s + getClientComputedTotal(it), 0);
  const finalPrice = Math.max(0, subtotal - (Number(discount) || 0));

  // ── save ───────────────────────────────────────────────────────────────────
  const buildQuotationPayload = (version: number) => ({
    projectId: selectedProjectId || undefined,
    leadId: selectedLeadId || undefined,
    lineItems: lineItems.map((li) => ({
      ...li,
      size: li.size || "",
      amount: Number(li.amount) || 0,
      quantity: li.quantity === "" || Number.isNaN(Number(li.quantity)) ? "" : Number(li.quantity),
    })),
    total: subtotal,
    discount: Number(discount) || 0,
    finalPrice,
    validUntil: validUntil || "",
    status: "draft" as const,
    version,
    materialDetails,
    warrantyDetails,
  });

  const persistQuotation = async () => {
    const run = async () => {
      const qId = quotationIdRef.current;
      const url = qId ? `/api/quotation/${qId}` : "/api/quotation";
      const method = qId ? "PUT" : "POST";
      const nextVersion = qId ? currentVersionRef.current + 1 : initialVersionRef.current;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildQuotationPayload(nextVersion)),
      });

      if (!res.ok) {
        let message = "Failed to save quotation.";
        try {
          const errBody = await res.json();
          if (typeof errBody?.error === "string") {
            message = errBody.error;
          } else if (Array.isArray(errBody?.error) && errBody.error[0]?.message) {
            message = errBody.error[0].message;
          }
        } catch {
          // Ignore non-JSON error body
        }
        throw new Error(message);
      }

      const data = await res.json();
      if (!qId && data?.id) {
        quotationIdRef.current = data.id;
        loadedSourceIdRef.current = data.id;
        window.history.replaceState(null, "", `/quotation/new?id=${data.id}`);
      }
      currentVersionRef.current = nextVersion;
      return nextVersion;
    };

    const promise = run();
    inFlightSaveRef.current = promise;
    try {
      return await promise;
    } finally {
      if (inFlightSaveRef.current === promise) {
        inFlightSaveRef.current = null;
      }
    }
  };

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
    if (lineItems.some((li) => !li.item.trim())) {
      toast.error("Add a description for every line item before saving.");
      return;
    }
    setIsSaving(true);
    try {
      if (inFlightSaveRef.current) {
        await inFlightSaveRef.current.catch(() => undefined);
      }
      const savedVersion = await persistQuotation();
      toast.success(`Quotation saved (v${savedVersion}).`);
      router.push(
        selectedProjectId ? `/projects/${selectedProjectId}` : `/leads/${selectedLeadId}`
      );
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Save failed.");
    } finally {
      setIsSaving(false);
    }
  };

  // auto-save
  useEffect(() => {
    if (
      isHydratingSource ||
      !hasUserEditedRef.current ||
      lineItems.length === 0 ||
      (!selectedProjectId && !selectedLeadId)
    ) {
      return;
    }
    const timer = setTimeout(async () => {
      if (inFlightSaveRef.current) return;
      setAutoSaveStatus("saving");
      try {
        await persistQuotation();
        setAutoSaveStatus("saved");
        setTimeout(() => setAutoSaveStatus("idle"), 2000);
      } catch {
        setAutoSaveStatus("idle");
      }
    }, 2500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isHydratingSource,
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
  if (isHydratingSource) {
    return (
      <PageLayout
        title={isCloneMode ? "Clone Quotation" : "Edit Quotation"}
        description={
          isCloneMode ? "Loading cloned quotation data..." : "Loading quotation details..."
        }
        maxWidth="7xl"
      >
        <div className="space-y-4">
          <Skeleton className="h-20 w-full rounded-xl" />
          <Skeleton className="h-10 w-72 rounded-lg" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title={
        isCloneMode ? "Clone Quotation" : quotationIdParam ? "Edit Quotation" : "Create Quotation"
      }
      description={
        isCloneMode
          ? "Review and adjust the cloned estimate before saving."
          : "Build itemised estimates for your projects."
      }
      maxWidth="7xl"
      className="pb-32"
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {autoSaveStatus === "saving" && (
            <Badge tone="neutral" className="animate-pulse">
              Saving…
            </Badge>
          )}
          {autoSaveStatus === "saved" && <Badge tone="success">✓ Saved</Badge>}
          <Button variant="secondary" size="sm" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setIsPreviewOpen(true)}
            disabled={lineItems.length === 0}
          >
            <Eye className="h-4 w-4" /> Preview
          </Button>
          <Button variant="primary" size="sm" onClick={saveQuotation} loading={isSaving}>
            {isSaving ? "Saving…" : "Save & Close"}
          </Button>
        </div>
      }
    >
      {/* ── Step 1: Project / Lead selector ── */}
      <div className="mb-6">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#616161]">
          Step 1 — Select Project or Lead
        </p>
        <div className="relative">
          {selectedLabel ? (
            /* Selected state */
            <Card className="flex items-center justify-between border border-black/10 bg-[#fafafa] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-black/8 bg-white text-[#101010]">
                  <FolderRoot className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#101010]">{selectedLabel}</p>
                  <p className="mt-0.5 text-xs text-[#616161]">
                    {selectedProjectId ? "Project" : "Lead"}
                  </p>
                </div>
              </div>
              <Button
                variant="subtle"
                size="sm"
                onClick={() => {
                  hasUserEditedRef.current = true;
                  setSelectedProjectId("");
                  setSelectedLeadId("");
                  setProject(null);
                  setLead(null);
                  setSiteVisit(null);
                  setIsProjectMenuOpen(true);
                }}
              >
                Change <X className="h-3.5 w-3.5" />
              </Button>
            </Card>
          ) : (
            /* Unselected — prominent CTA */
            <button
              type="button"
              onClick={() => setIsProjectMenuOpen(true)}
              className="group flex w-full cursor-pointer items-center gap-4 rounded-xl border-2 border-dashed border-black/15 bg-[#f7f7f7] px-6 py-5 transition-colors hover:border-black/30 hover:bg-[#f2f2f2]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-black/8 bg-white text-[#101010]">
                <FolderRoot className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-[#101010]">Select a Project or Lead</p>
                <p className="mt-0.5 text-xs text-[#616161]">Required before adding items</p>
              </div>
              <ChevronDown className="ml-auto h-4 w-4 text-[#616161] transition-colors group-hover:text-[#101010]" />
            </button>
          )}

          {/* Dropdown */}
          {isProjectMenuOpen && (
            <div className="absolute left-0 top-full z-50 mt-1.5 w-full overflow-hidden rounded-xl border border-black/10 bg-white shadow-2xl md:w-[480px]">
              <div className="flex items-center gap-2 border-b border-black/8 p-3">
                <Input
                  placeholder="Search projects or leads…"
                  value={projectSearch}
                  onChange={(e) => setProjectSearch(e.target.value)}
                  autoFocus
                  className="text-xs"
                />
                <Button
                  variant="subtle"
                  size="sm"
                  aria-label="Close selector"
                  onClick={() => setIsProjectMenuOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="max-h-[320px] overflow-y-auto">
                {filteredProjects.length > 0 && (
                  <div>
                    <p className="border-b border-black/8 bg-[#fafafa] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#616161]">
                      Projects
                    </p>
                    {filteredProjects.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => {
                          hasUserEditedRef.current = true;
                          setSelectedProjectId(p.id);
                          setSelectedLeadId("");
                          setIsProjectMenuOpen(false);
                          setProjectSearch("");
                        }}
                        className="group flex cursor-pointer items-center justify-between border-b border-black/8 px-4 py-3 transition-colors hover:bg-[#f7f7f7]"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/8 bg-[#f7f7f7] text-[#616161]">
                            <Briefcase className="h-3.5 w-3.5" />
                          </div>
                          <p className="text-sm font-medium text-[#101010]">{p.name}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-[#616161] opacity-0 transition-opacity group-hover:opacity-100" />
                      </div>
                    ))}
                  </div>
                )}
                {filteredLeads.length > 0 && (
                  <div>
                    <p className="border-b border-black/8 bg-[#fafafa] px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#616161]">
                      Leads
                    </p>
                    {filteredLeads.map((l) => (
                      <div
                        key={l.id}
                        onClick={() => {
                          hasUserEditedRef.current = true;
                          setSelectedLeadId(l.id);
                          setSelectedProjectId("");
                          setIsProjectMenuOpen(false);
                          setProjectSearch("");
                        }}
                        className="group flex cursor-pointer items-center justify-between border-b border-black/8 px-4 py-3 transition-colors hover:bg-[#f7f7f7]"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-black/8 bg-[#f7f7f7] text-[#101010]">
                            <Star className="h-3.5 w-3.5" />
                          </div>
                          <p className="text-sm font-medium text-[#101010]">{l.name}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-[#616161] opacity-0 transition-opacity group-hover:opacity-100" />
                      </div>
                    ))}
                  </div>
                )}
                {filteredProjects.length === 0 && filteredLeads.length === 0 && (
                  <p className="py-10 text-center text-sm text-[#616161]">No results found</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Step 2: Rooms + line items ── */}
      <div>
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#616161]">
          Step 2 — Add Items by Room
        </p>

        {/* Room tabs */}
        <div className="mb-0 flex items-center gap-0 overflow-x-auto border-b border-black/10">
          {rooms.map((room) => (
            <div
              key={room}
              className={cn(
                "group flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap border-b-2 px-4 py-2.5 transition-all",
                activeRoom === room
                  ? "border-b-[#101010] font-semibold text-[#101010]"
                  : "border-b-transparent text-[#616161] hover:text-[#101010]"
              )}
              onClick={() => setActiveRoom(room)}
            >
              <Layers
                className={cn(
                  "h-3.5 w-3.5 shrink-0",
                  activeRoom === room ? "text-[#101010]" : "text-[#8a8a8a]"
                )}
              />
              <span className="text-xs font-semibold uppercase tracking-wider">{room}</span>
              <Badge tone="neutral">{lineItems.filter((li) => li.roomName === room).length}</Badge>
              {/* rename / remove on hover */}
              <div className="ml-1 hidden items-center gap-1 group-hover:flex">
                <button
                  type="button"
                  aria-label={`Rename ${room}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    renameRoom(room);
                  }}
                  className="cursor-pointer text-[#616161] transition-colors hover:text-[#101010]"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                {rooms.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove ${room}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      removeRoom(room);
                    }}
                    className="cursor-pointer text-[#616161] transition-colors hover:text-[#b91c1c]"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={addRoom}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 border-b-2 border-b-transparent px-4 py-2.5 text-xs font-medium text-[#616161] transition-colors hover:text-[#101010]"
          >
            <Plus className="h-3.5 w-3.5" /> Add Room
          </button>
        </div>

        {/* Line items table */}
        <TableCard className="mt-3">
          {activeItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-16">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-dashed border-black/15 bg-[#f7f7f7] text-[#8a8a8a]">
                <Plus className="h-5 w-5" />
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-[#101010]">No items in {activeRoom}</p>
                <p className="mt-1 text-xs text-[#616161]">
                  Click &quot;Add Item&quot; below to add a bill-of-quantities entry.
                </p>
              </div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[32%] px-5">Item Description</TableHead>
                  <TableHead className="w-[10%]">Material</TableHead>
                  <TableHead className="w-[13%]">Size (L×W)</TableHead>
                  <TableHead align="center" className="w-[8%]">
                    Qty
                  </TableHead>
                  <TableHead align="right" className="w-[12%]">
                    Unit Rate
                  </TableHead>
                  <TableHead align="right" className="w-[12%]">
                    Total
                  </TableHead>
                  <TableHead className="w-[10%]" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {activeItems.map((item) => (
                  <TableRow key={item.id} className="group">
                    {/* Item name with typeahead */}
                    <TableCell className="px-5 py-2.5">
                      <ItemNameInput
                        value={item.item || ""}
                        onChange={(v) => updateItemName(item.id, v)}
                        priceList={priceList}
                        onSelectMaster={(master) => selectMasterForItem(item.id, master)}
                      />
                    </TableCell>
                    {/* Material — dropdown if from master list, free text otherwise */}
                    <TableCell>
                      {priceList.find((p) => p.item === item.item)?.materialRates ? (
                        <select
                          aria-label="Material grade"
                          value={item.material || "MR_PLY"}
                          onChange={(e) => updateItem(item.id, { material: e.target.value })}
                          className="w-full cursor-pointer border-none bg-transparent text-xs font-semibold uppercase text-[#101010] focus:outline-none"
                        >
                          {MATERIAL_GRADES.map((g) => (
                            <option key={g.value} value={g.value}>
                              {g.shortLabel}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          value={item.material || ""}
                          onChange={(e) => updateItem(item.id, { material: e.target.value })}
                          className="w-full border-none bg-transparent text-xs font-medium uppercase text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
                          placeholder="Material"
                        />
                      )}
                    </TableCell>
                    {/* Size / Dimensions */}
                    <TableCell>
                      {(() => {
                        const { area, preview } = parseSpecsToFtIn(item.size || "");
                        const hasArea = item.size && area > 1;
                        return (
                          <div className="flex flex-col gap-0.5">
                            <input
                              value={item.size || ""}
                              onChange={(e) => updateItem(item.id, { size: e.target.value })}
                              className="w-full border-none bg-transparent font-mono text-xs font-semibold text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
                              placeholder="e.g. 10x12"
                            />
                            {hasArea && (
                              <span className="text-[11px] leading-none text-[#616161]">
                                {preview} · {area.toFixed(1)} sqft
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </TableCell>
                    {/* Qty */}
                    <TableCell align="center">
                      <input
                        type="number"
                        value={item.quantity === 0 ? 0 : item.quantity || ""}
                        onChange={(e) => {
                          const v = e.target.value;
                          const parsed = parseInt(v, 10);
                          updateItem(item.id, {
                            quantity:
                              v === "" || Number.isNaN(parsed) ? ("" as unknown as number) : parsed,
                          });
                        }}
                        className="w-full border-none bg-transparent text-center text-sm font-semibold text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
                      />
                    </TableCell>
                    {/* Rate */}
                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1">
                        <span className="text-xs text-[#616161]">Rs.</span>
                        <input
                          type="number"
                          value={item.amount === 0 ? 0 : item.amount || ""}
                          onChange={(e) => {
                            const v = e.target.value;
                            const parsed = parseFloat(v);
                            updateItem(item.id, {
                              amount:
                                v === "" || Number.isNaN(parsed)
                                  ? ("" as unknown as number)
                                  : parsed,
                            });
                          }}
                          onBlur={(e) => {
                            if (e.target.value === "") updateItem(item.id, { amount: 0 });
                          }}
                          className="w-20 border-none bg-transparent text-right font-mono text-xs font-semibold text-[#101010] focus:outline-none"
                        />
                      </div>
                    </TableCell>
                    {/* Total */}
                    <TableCell numeric align="right">
                      <span className="font-mono text-sm font-semibold text-[#101010]">
                        Rs.
                        {getClientComputedTotal(item).toLocaleString(undefined, {
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </TableCell>
                    {/* Actions */}
                    <TableCell align="right">
                      <div className="flex items-center justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <Button
                          variant="subtle"
                          size="sm"
                          onClick={() => {
                            setItemToClone(item);
                            setIsCloneDialogOpen(true);
                          }}
                          title="Copy to another room"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="danger-soft"
                          size="sm"
                          onClick={() => removeItem(item.id)}
                          title="Delete"
                        >
                          <Trash className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          {/* Add item row */}
          <div className="flex items-center justify-between gap-3 border-t border-black/8 bg-[#fafafa] px-5 py-3">
            <Button variant="secondary" size="sm" onClick={() => addCustomItem(activeRoom)}>
              <Plus className="h-3.5 w-3.5" /> Add Item to {activeRoom}
            </Button>
            {activeItems.length > 0 && (
              <span className="text-xs font-medium text-[#616161]">
                Room total:{" "}
                <span className="font-semibold text-[#101010] tabular-nums">
                  Rs.
                  {activeItems
                    .reduce((s, it) => s + getClientComputedTotal(it), 0)
                    .toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </span>
            )}
          </div>
        </TableCard>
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
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Copy to Room</DialogTitle>
            <DialogDescription>Select the destination room</DialogDescription>
          </DialogHeader>
          <div className="mt-2 grid gap-2">
            {rooms.map((room) => (
              <button
                key={room}
                type="button"
                onClick={() => itemToClone && cloneItem(itemToClone, room)}
                className="group flex cursor-pointer items-center justify-between rounded-xl border border-black/8 bg-[#f7f7f7] px-4 py-3 text-left transition-colors hover:border-black/20 hover:bg-[#efefef]"
              >
                <div className="flex items-center gap-3">
                  <Layers className="h-4 w-4 text-[#616161] group-hover:text-[#101010]" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#101010]">
                    {room}
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 text-[#616161] opacity-0 transition-opacity group-hover:opacity-100" />
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* ── Step 3: Material Details ── */}
      <div className="mt-8">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#616161]">
          Step 3 — Material Details (End of File)
        </p>
        <TableCard>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead align="center" className="w-[10%]">
                  Sl.
                </TableHead>
                <TableHead className="w-[35%]">Material</TableHead>
                <TableHead className="w-[25%]">Quality</TableHead>
                <TableHead className="w-[20%]">Company</TableHead>
                <TableHead className="w-[10%]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {materialDetails.map((detail, index) => (
                <TableRow key={detail.id} className="group">
                  <TableCell align="center" muted className="font-mono text-xs">
                    {index + 1}
                  </TableCell>
                  <TableCell>
                    <input
                      value={detail.material}
                      onChange={(e) => {
                        hasUserEditedRef.current = true;
                        const newDetails = [...materialDetails];
                        newDetails[index] = { ...newDetails[index], material: e.target.value };
                        setMaterialDetails(newDetails);
                      }}
                      className="w-full border-none bg-transparent py-1 text-sm font-semibold text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
                      placeholder="e.g. PLYWOOD"
                    />
                  </TableCell>
                  <TableCell>
                    <input
                      value={detail.quality}
                      onChange={(e) => {
                        hasUserEditedRef.current = true;
                        const newDetails = [...materialDetails];
                        newDetails[index] = { ...newDetails[index], quality: e.target.value };
                        setMaterialDetails(newDetails);
                      }}
                      className="w-full border-none bg-transparent py-1 text-sm text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
                      placeholder="e.g. BWP 710"
                    />
                  </TableCell>
                  <TableCell>
                    <input
                      value={detail.company}
                      onChange={(e) => {
                        hasUserEditedRef.current = true;
                        const newDetails = [...materialDetails];
                        newDetails[index] = { ...newDetails[index], company: e.target.value };
                        setMaterialDetails(newDetails);
                      }}
                      className="w-full border-none bg-transparent py-1 text-sm text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
                      placeholder="e.g. ROYAL PRIME"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      variant="danger-soft"
                      size="sm"
                      aria-label="Remove material detail"
                      onClick={() => {
                        hasUserEditedRef.current = true;
                        setMaterialDetails(materialDetails.filter((d) => d.id !== detail.id));
                      }}
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="border-t border-black/8 bg-[#fafafa] px-5 py-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                hasUserEditedRef.current = true;
                setMaterialDetails([
                  ...materialDetails,
                  { id: crypto.randomUUID(), material: "", quality: "", company: "" },
                ]);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Add Material Detail
            </Button>
          </div>
        </TableCard>
      </div>

      {/* ── Step 4: Warranty Details ── */}
      <div className="mt-8 mb-16">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-[#616161]">
          Step 4 — Warranty Details (End of File)
        </p>
        <TableCard>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead align="center" className="w-[10%]">
                  Sl.
                </TableHead>
                <TableHead className="w-[40%]">Material</TableHead>
                <TableHead className="w-[20%]">Warranty Period</TableHead>
                <TableHead className="w-[20%]">Condition</TableHead>
                <TableHead className="w-[10%]" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {warrantyDetails.map((detail, index) => (
                <TableRow key={detail.id} className="group">
                  <TableCell align="center" muted className="font-mono text-xs">
                    {index + 1}
                  </TableCell>
                  <TableCell>
                    <input
                      value={detail.material}
                      onChange={(e) => {
                        hasUserEditedRef.current = true;
                        const newDetails = [...warrantyDetails];
                        newDetails[index] = { ...newDetails[index], material: e.target.value };
                        setWarrantyDetails(newDetails);
                      }}
                      className="w-full border-none bg-transparent py-1 text-sm font-semibold text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
                      placeholder="e.g. PLYWOOD"
                    />
                  </TableCell>
                  <TableCell>
                    <input
                      value={detail.warrantyPeriod}
                      onChange={(e) => {
                        hasUserEditedRef.current = true;
                        const newDetails = [...warrantyDetails];
                        newDetails[index] = {
                          ...newDetails[index],
                          warrantyPeriod: e.target.value,
                        };
                        setWarrantyDetails(newDetails);
                      }}
                      className="w-full border-none bg-transparent py-1 text-sm text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
                      placeholder="e.g. 10 YEARS"
                    />
                  </TableCell>
                  <TableCell>
                    <input
                      value={detail.condition}
                      onChange={(e) => {
                        hasUserEditedRef.current = true;
                        const newDetails = [...warrantyDetails];
                        newDetails[index] = { ...newDetails[index], condition: e.target.value };
                        setWarrantyDetails(newDetails);
                      }}
                      className="w-full border-none bg-transparent py-1 text-sm text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
                      placeholder="e.g. MANUFACTURER"
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      variant="danger-soft"
                      size="sm"
                      aria-label="Remove warranty detail"
                      onClick={() => {
                        hasUserEditedRef.current = true;
                        setWarrantyDetails(warrantyDetails.filter((d) => d.id !== detail.id));
                      }}
                      className="opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <Trash className="h-3.5 w-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="border-t border-black/8 bg-[#fafafa] px-5 py-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                hasUserEditedRef.current = true;
                setWarrantyDetails([
                  ...warrantyDetails,
                  { id: crypto.randomUUID(), material: "", warrantyPeriod: "", condition: "" },
                ]);
              }}
            >
              <Plus className="h-3.5 w-3.5" /> Add Warranty Detail
            </Button>
          </div>
        </TableCard>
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
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-black/10 bg-white/95 shadow-[0_-6px_24px_rgba(0,0,0,0.06)] backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-6 px-4 py-3.5 md:px-8">
          {/* Valid until */}
          <div className="flex items-center gap-2.5">
            <Calendar className="h-4 w-4 text-[#616161]" />
            <Label htmlFor="quotation-valid-until" className="text-xs font-medium text-[#616161]">
              Valid Until
            </Label>
            <Input
              id="quotation-valid-until"
              type="date"
              value={validUntil}
              onChange={(e) => {
                hasUserEditedRef.current = true;
                setValidUntil(e.target.value);
              }}
              className="w-36 text-xs"
            />
          </div>

          <div className="h-6 w-px bg-black/10" />

          {/* Subtotal */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-[#616161]">
              Subtotal
            </span>
            <span className="font-mono text-sm font-semibold text-[#101010] tabular-nums">
              Rs.{subtotal.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          </div>

          {/* Discount */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium uppercase tracking-wider text-[#616161]">
              Discount
            </span>
            <div className="w-32">
              <Input
                prefix="Rs."
                type="number"
                value={discount === 0 ? 0 : discount || ""}
                onChange={(e) => {
                  hasUserEditedRef.current = true;
                  const v = e.target.value;
                  const parsed = parseFloat(v);
                  setDiscount(
                    v === "" || Number.isNaN(parsed) ? ("" as unknown as number) : parsed
                  );
                }}
                onBlur={(e) => {
                  if (e.target.value === "") {
                    hasUserEditedRef.current = true;
                    setDiscount(0);
                  }
                }}
                className="text-right font-mono text-xs font-semibold"
              />
            </div>
          </div>

          {/* Final price */}
          <div className="ml-auto flex items-center gap-4">
            <div className="text-right">
              <p className="text-[11px] font-medium uppercase tracking-wider text-[#616161]">
                Final Price
              </p>
              <p className="font-mono text-xl font-bold leading-tight tracking-tight text-[#101010] tabular-nums">
                Rs.{finalPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="h-9 w-px bg-black/10" />
            <Button variant="primary" size="md" onClick={saveQuotation} loading={isSaving}>
              {isSaving ? "Saving…" : "Save & Close"}
            </Button>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
