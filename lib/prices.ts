// ─── Work Categories ──────────────────────────────────────────────────────────
// Mirrors standard Indian interior BOQ (Bill of Quantities) structure.
export type WorkCategory =
  | "CARPENTRY"
  | "MODULAR_KITCHEN"
  | "FALSE_CEILING"
  | "FLOORING"
  | "PAINTING"
  | "ELECTRICAL"
  | "CIVIL"
  | "GLASS_ACP"
  | "HARDWARE"
  | "UPHOLSTERY"
  | "MISCELLANEOUS";

export const WORK_CATEGORIES: { value: WorkCategory; label: string; emoji: string }[] = [
  { value: "CARPENTRY", label: "Carpentry & Woodwork", emoji: "🪵" },
  { value: "MODULAR_KITCHEN", label: "Modular Kitchen", emoji: "🍳" },
  { value: "FALSE_CEILING", label: "False Ceiling", emoji: "🏛" },
  { value: "FLOORING", label: "Flooring", emoji: "🔳" },
  { value: "PAINTING", label: "Painting & Wall", emoji: "🖌" },
  { value: "ELECTRICAL", label: "Electrical", emoji: "⚡" },
  { value: "CIVIL", label: "Civil & Masonry", emoji: "🧱" },
  { value: "GLASS_ACP", label: "Glass & ACP", emoji: "🪟" },
  { value: "HARDWARE", label: "Hardware & Fittings", emoji: "🔩" },
  { value: "UPHOLSTERY", label: "Upholstery & Furnishing", emoji: "🛋" },
  { value: "MISCELLANEOUS", label: "Miscellaneous", emoji: "📦" },
];

// ─── Unit Types ───────────────────────────────────────────────────────────────
export type UnitType = "SQ_FT" | "RFT" | "PER_PC" | "LUMP_SUM";

export const UNIT_LABELS: Record<UnitType, string> = {
  SQ_FT: "Sq. Ft.",
  RFT: "RFT",
  PER_PC: "Per Pc",
  LUMP_SUM: "Lump Sum",
};

// ─── Material Grades ──────────────────────────────────────────────────────────
// Plywood / board grades used in Indian interior work, in ascending quality order.
export type MaterialGrade = "MDF" | "MR_PLY" | "BWR_303" | "BWP_710" | "BWP_CENTURY";

export const MATERIAL_GRADES: { value: MaterialGrade; label: string; shortLabel: string }[] = [
  { value: "MDF", label: "MDF (Medium Density Fibreboard)", shortLabel: "MDF" },
  { value: "MR_PLY", label: "MR Ply (IS 303 — Moisture Resistant)", shortLabel: "MR Ply" },
  { value: "BWR_303", label: "BWR 303 (Boiling Water Resistant)", shortLabel: "BWR 303" },
  { value: "BWP_710", label: "BWP 710 (Boiling Water Proof — IS 710)", shortLabel: "BWP 710" },
  {
    value: "BWP_CENTURY",
    label: "Century BWP (Premium Brand, Kitchen-grade)",
    shortLabel: "Century",
  },
];

// ─── Master List Item ──────────────────────────────────────────────────────────
export interface PriceListItem {
  id: string;
  slNo: string;
  category: WorkCategory;
  item: string;
  description?: string; // spec notes shown in quotation dropdown
  unit: UnitType;

  // CARPENTRY + MODULAR_KITCHEN: rates differ by plywood grade
  materialRates?: Partial<Record<MaterialGrade, number>>;

  // All other categories: single base rate
  baseRate?: number;

  profitMargin?: number; // percentage — e.g. 15 = 15%
  isComplimentary?: boolean; // included in package, show ₹0 in quotation
}

// ─── Initial / Seed Data ─────────────────────────────────────────────────────
// Default fallback when no custom price list exists in the database.
// Rates are approximate Indian market rates (2024–25, Tier-1 cities).
export const INITIAL_PRICE_LIST: PriceListItem[] = [
  // ── CARPENTRY & WOODWORK ─────────────────────────────────────────────────
  {
    id: "c-01",
    slNo: "01",
    category: "CARPENTRY",
    item: "Wardrobe",
    description: "Sliding / hinged doors with internal fittings",
    unit: "SQ_FT",
    materialRates: { MDF: 800, MR_PLY: 1000, BWR_303: 1100, BWP_710: 1300, BWP_CENTURY: 2200 },
    profitMargin: 15,
  },
  {
    id: "c-02",
    slNo: "02",
    category: "CARPENTRY",
    item: "King Size Bed (6×7)",
    description: "With hydraulic storage box",
    unit: "PER_PC",
    materialRates: {
      MDF: 20360,
      MR_PLY: 31360,
      BWR_303: 40360,
      BWP_710: 48360,
      BWP_CENTURY: 56360,
    },
    profitMargin: 15,
  },
  {
    id: "c-03",
    slNo: "03",
    category: "CARPENTRY",
    item: "Queen Size Bed (5×6)",
    description: "With hydraulic storage box",
    unit: "PER_PC",
    materialRates: {
      MDF: 17360,
      MR_PLY: 28360,
      BWR_303: 37360,
      BWP_710: 45360,
      BWP_CENTURY: 53360,
    },
    profitMargin: 15,
  },
  {
    id: "c-04",
    slNo: "04",
    category: "CARPENTRY",
    item: "Single Bed (3×6)",
    description: "With hydraulic storage box",
    unit: "PER_PC",
    materialRates: {
      MDF: 12000,
      MR_PLY: 18000,
      BWR_303: 24000,
      BWP_710: 30000,
      BWP_CENTURY: 38000,
    },
    profitMargin: 15,
  },
  {
    id: "c-05",
    slNo: "05",
    category: "CARPENTRY",
    item: "Dressing Unit",
    description: "With mirror and storage drawers",
    unit: "SQ_FT",
    materialRates: { MDF: 500, MR_PLY: 800, BWR_303: 900, BWP_710: 1000, BWP_CENTURY: 1100 },
    profitMargin: 15,
  },
  {
    id: "c-06",
    slNo: "06",
    category: "CARPENTRY",
    item: "Side Table (2 pcs)",
    unit: "PER_PC",
    materialRates: { MDF: 4000, MR_PLY: 8000, BWR_303: 10000, BWP_710: 12000, BWP_CENTURY: 15000 },
    profitMargin: 15,
  },
  {
    id: "c-07",
    slNo: "07",
    category: "CARPENTRY",
    item: "TV Unit",
    description: "With back panel and storage",
    unit: "SQ_FT",
    materialRates: { MDF: 500, MR_PLY: 800, BWR_303: 900, BWP_710: 1100, BWP_CENTURY: 1250 },
    profitMargin: 15,
  },
  {
    id: "c-08",
    slNo: "08",
    category: "CARPENTRY",
    item: "Crockery / Display Unit",
    unit: "SQ_FT",
    materialRates: { MDF: 800, MR_PLY: 1000, BWR_303: 1100, BWP_710: 1300, BWP_CENTURY: 2200 },
    profitMargin: 15,
  },
  {
    id: "c-09",
    slNo: "09",
    category: "CARPENTRY",
    item: "Bar Unit",
    unit: "SQ_FT",
    materialRates: { MDF: 800, MR_PLY: 1000, BWR_303: 1100, BWP_710: 1300, BWP_CENTURY: 2200 },
    profitMargin: 15,
  },
  {
    id: "c-10",
    slNo: "10",
    category: "CARPENTRY",
    item: "Pooja Unit / Mandir",
    unit: "SQ_FT",
    materialRates: { MDF: 500, MR_PLY: 700, BWR_303: 800, BWP_710: 1100, BWP_CENTURY: 1600 },
    profitMargin: 15,
  },
  {
    id: "c-11",
    slNo: "11",
    category: "CARPENTRY",
    item: "Study Table with Shelves",
    unit: "SQ_FT",
    materialRates: { MDF: 600, MR_PLY: 900, BWR_303: 1000, BWP_710: 1200, BWP_CENTURY: 1700 },
    profitMargin: 15,
  },
  {
    id: "c-12",
    slNo: "12",
    category: "CARPENTRY",
    item: "Bookshelf / Open Shelving",
    unit: "SQ_FT",
    materialRates: { MDF: 500, MR_PLY: 750, BWR_303: 850, BWP_710: 1050, BWP_CENTURY: 1400 },
    profitMargin: 15,
  },
  {
    id: "c-13",
    slNo: "13",
    category: "CARPENTRY",
    item: "Shoe Rack",
    unit: "SQ_FT",
    materialRates: { MDF: 400, MR_PLY: 600, BWR_303: 700, BWP_710: 900, BWP_CENTURY: 1200 },
    isComplimentary: true,
  },
  {
    id: "c-14",
    slNo: "14",
    category: "CARPENTRY",
    item: "Loft Storage Unit",
    unit: "SQ_FT",
    materialRates: { MDF: 350, MR_PLY: 550, BWR_303: 650, BWP_710: 850, BWP_CENTURY: 1100 },
    isComplimentary: true,
  },
  {
    id: "c-15",
    slNo: "15",
    category: "CARPENTRY",
    item: "Foyer / Entry Console",
    description: "Console + mirror + storage",
    unit: "SQ_FT",
    materialRates: { MDF: 700, MR_PLY: 950, BWR_303: 1050, BWP_710: 1250, BWP_CENTURY: 1800 },
    profitMargin: 15,
  },

  // ── MODULAR KITCHEN ──────────────────────────────────────────────────────
  {
    id: "mk-01",
    slNo: "16",
    category: "MODULAR_KITCHEN",
    item: "Lower Cabinet (Base Unit)",
    description: "Carcase + shutter, 720 mm height",
    unit: "SQ_FT",
    materialRates: { MDF: 900, MR_PLY: 1100, BWR_303: 1200, BWP_710: 1400, BWP_CENTURY: 2400 },
    profitMargin: 15,
  },
  {
    id: "mk-02",
    slNo: "17",
    category: "MODULAR_KITCHEN",
    item: "Eye Level Cabinet",
    description: "Wall-mounted, 300 mm depth",
    unit: "SQ_FT",
    materialRates: { MDF: 500, MR_PLY: 800, BWR_303: 900, BWP_710: 1200, BWP_CENTURY: 1600 },
    profitMargin: 15,
  },
  {
    id: "mk-03",
    slNo: "18",
    category: "MODULAR_KITCHEN",
    item: "Overhead / Tall Unit",
    description: "Full-height loft cabinet",
    unit: "SQ_FT",
    materialRates: { MDF: 800, MR_PLY: 1000, BWR_303: 1100, BWP_710: 1300, BWP_CENTURY: 2200 },
    profitMargin: 15,
  },
  {
    id: "mk-04",
    slNo: "19",
    category: "MODULAR_KITCHEN",
    item: "Countertop — Granite",
    description: "25 mm thick, 600 mm depth",
    unit: "RFT",
    baseRate: 2200,
    profitMargin: 12,
  },
  {
    id: "mk-05",
    slNo: "20",
    category: "MODULAR_KITCHEN",
    item: "Countertop — Quartz / Engineered Stone",
    description: "20 mm engineered quartz",
    unit: "RFT",
    baseRate: 3800,
    profitMargin: 12,
  },

  // ── FALSE CEILING ────────────────────────────────────────────────────────
  {
    id: "fc-01",
    slNo: "21",
    category: "FALSE_CEILING",
    item: "Gypsum Board False Ceiling",
    description: "Saint Gobain / USG Boral, standard",
    unit: "SQ_FT",
    baseRate: 125,
    profitMargin: 15,
  },
  {
    id: "fc-02",
    slNo: "22",
    category: "FALSE_CEILING",
    item: "POP False Ceiling",
    description: "Plaster of Paris finish",
    unit: "SQ_FT",
    baseRate: 95,
    profitMargin: 15,
  },
  {
    id: "fc-03",
    slNo: "23",
    category: "FALSE_CEILING",
    item: "Cove Lighting (LED Profile)",
    description: "Including concealed LED strip light",
    unit: "RFT",
    baseRate: 350,
    profitMargin: 15,
  },
  {
    id: "fc-04",
    slNo: "24",
    category: "FALSE_CEILING",
    item: "PVC Grid / T-Bar Ceiling",
    unit: "SQ_FT",
    baseRate: 85,
    profitMargin: 12,
  },

  // ── FLOORING ─────────────────────────────────────────────────────────────
  {
    id: "fl-01",
    slNo: "25",
    category: "FLOORING",
    item: "Vitrified Tile Flooring",
    description: "Supply + fixing, standard grade tiles",
    unit: "SQ_FT",
    baseRate: 95,
    profitMargin: 12,
  },
  {
    id: "fl-02",
    slNo: "26",
    category: "FLOORING",
    item: "Marble Flooring",
    description: "Indian / Italian marble, supply + fixing",
    unit: "SQ_FT",
    baseRate: 280,
    profitMargin: 12,
  },
  {
    id: "fl-03",
    slNo: "27",
    category: "FLOORING",
    item: "Engineered Wood Flooring",
    description: "8 mm click-lock boards",
    unit: "SQ_FT",
    baseRate: 165,
    profitMargin: 12,
  },
  {
    id: "fl-04",
    slNo: "28",
    category: "FLOORING",
    item: "Tile Skirting / Dado",
    description: "4-inch skirting, supply + fixing",
    unit: "RFT",
    baseRate: 75,
    profitMargin: 12,
  },

  // ── PAINTING & WALL FINISH ────────────────────────────────────────────────
  {
    id: "pw-01",
    slNo: "29",
    category: "PAINTING",
    item: "Interior Emulsion Paint",
    description: "Putty + primer + 2 coats emulsion",
    unit: "SQ_FT",
    baseRate: 25,
    profitMargin: 10,
  },
  {
    id: "pw-02",
    slNo: "30",
    category: "PAINTING",
    item: "Texture / Designer Wall",
    description: "Feature wall, textured finish",
    unit: "SQ_FT",
    baseRate: 65,
    profitMargin: 12,
  },
  {
    id: "pw-03",
    slNo: "31",
    category: "PAINTING",
    item: "Wallpaper Installation",
    description: "Supply + installation",
    unit: "SQ_FT",
    baseRate: 120,
    profitMargin: 12,
  },
  {
    id: "pw-04",
    slNo: "32",
    category: "PAINTING",
    item: "Stone / PVC Wall Cladding",
    unit: "SQ_FT",
    baseRate: 180,
    profitMargin: 12,
  },

  // ── ELECTRICAL ────────────────────────────────────────────────────────────
  {
    id: "el-01",
    slNo: "33",
    category: "ELECTRICAL",
    item: "Room Electrical Work (Complete)",
    description: "Wiring, switchboard, fan & light points",
    unit: "LUMP_SUM",
    baseRate: 14580,
    profitMargin: 10,
  },
  {
    id: "el-02",
    slNo: "34",
    category: "ELECTRICAL",
    item: "Additional Electrical Point",
    unit: "PER_PC",
    baseRate: 850,
    profitMargin: 10,
  },
  {
    id: "el-03",
    slNo: "35",
    category: "ELECTRICAL",
    item: "Fan Installation (with point)",
    unit: "PER_PC",
    baseRate: 1800,
    profitMargin: 10,
  },
  {
    id: "el-04",
    slNo: "36",
    category: "ELECTRICAL",
    item: "Light Fixture (Spot / Panel)",
    description: "Supply + installation",
    unit: "PER_PC",
    baseRate: 1200,
    profitMargin: 15,
  },

  // ── CIVIL & MASONRY ───────────────────────────────────────────────────────
  {
    id: "cv-01",
    slNo: "37",
    category: "CIVIL",
    item: "Brick Partition Wall",
    description: "4-inch brick + plastering",
    unit: "SQ_FT",
    baseRate: 90,
    profitMargin: 10,
  },
  {
    id: "cv-02",
    slNo: "38",
    category: "CIVIL",
    item: "Tile Fixing Labour",
    unit: "SQ_FT",
    baseRate: 35,
    profitMargin: 10,
  },
  {
    id: "cv-03",
    slNo: "39",
    category: "CIVIL",
    item: "Bathroom Waterproofing",
    description: "DR Fixit / Fosroc 2-coat system",
    unit: "SQ_FT",
    baseRate: 75,
    profitMargin: 10,
  },

  // ── GLASS & ACP ───────────────────────────────────────────────────────────
  {
    id: "gl-01",
    slNo: "40",
    category: "GLASS_ACP",
    item: "Mirror (Plain / Tinted)",
    description: "5 mm, supply + installation",
    unit: "SQ_FT",
    baseRate: 180,
    profitMargin: 12,
  },
  {
    id: "gl-02",
    slNo: "41",
    category: "GLASS_ACP",
    item: "Bathroom Glass Partition",
    description: "8 mm toughened glass, 1 panel",
    unit: "PER_PC",
    baseRate: 16500,
    profitMargin: 12,
  },
  {
    id: "gl-03",
    slNo: "42",
    category: "GLASS_ACP",
    item: "Door / Window Film & Paneling",
    unit: "PER_PC",
    baseRate: 5750,
    profitMargin: 12,
  },
  {
    id: "gl-04",
    slNo: "43",
    category: "GLASS_ACP",
    item: "ACP Cladding (Feature Wall)",
    unit: "SQ_FT",
    baseRate: 280,
    profitMargin: 12,
  },

  // ── HARDWARE & FITTINGS ───────────────────────────────────────────────────
  {
    id: "hw-01",
    slNo: "44",
    category: "HARDWARE",
    item: "Soft-Close Hinges",
    description: "Hettich / Hafele brand",
    unit: "PER_PC",
    baseRate: 280,
    profitMargin: 20,
  },
  {
    id: "hw-02",
    slNo: "45",
    category: "HARDWARE",
    item: "Drawer Channel (Full Extension)",
    description: "Hettich / Hafele brand",
    unit: "PER_PC",
    baseRate: 650,
    profitMargin: 20,
  },
  {
    id: "hw-03",
    slNo: "46",
    category: "HARDWARE",
    item: "Cabinet Handles",
    unit: "PER_PC",
    baseRate: 120,
    profitMargin: 25,
  },
  {
    id: "hw-04",
    slNo: "47",
    category: "HARDWARE",
    item: "Magic Corner / Carousel Unit",
    description: "For corner base cabinet",
    unit: "PER_PC",
    baseRate: 4200,
    profitMargin: 20,
  },

  // ── UPHOLSTERY & FURNISHING ───────────────────────────────────────────────
  {
    id: "uf-01",
    slNo: "48",
    category: "UPHOLSTERY",
    item: "Sofa (3-Seater)",
    description: "Premium fabric, solid wood frame",
    unit: "PER_PC",
    baseRate: 38000,
    profitMargin: 15,
  },
  {
    id: "uf-02",
    slNo: "49",
    category: "UPHOLSTERY",
    item: "Sofa Cum Bed",
    unit: "PER_PC",
    baseRate: 25080,
    profitMargin: 15,
  },
  {
    id: "uf-03",
    slNo: "50",
    category: "UPHOLSTERY",
    item: "Dining Table + 6 Chairs",
    description: "Solid wood / engineered wood",
    unit: "PER_PC",
    baseRate: 41680,
    profitMargin: 15,
  },
  {
    id: "uf-04",
    slNo: "51",
    category: "UPHOLSTERY",
    item: "Center Table",
    unit: "PER_PC",
    baseRate: 12000,
    profitMargin: 15,
  },
  {
    id: "uf-05",
    slNo: "52",
    category: "UPHOLSTERY",
    item: "Curtains (per window)",
    description: "Including rod and fittings",
    unit: "PER_PC",
    baseRate: 4500,
    profitMargin: 20,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Returns the representative/display rate for an item (used in typeahead previews). */
export function getDisplayRate(item: PriceListItem): number {
  if (item.materialRates) {
    return item.materialRates.MR_PLY ?? item.materialRates.BWR_303 ?? item.materialRates.MDF ?? 0;
  }
  return item.baseRate ?? 0;
}

/** Returns the rate for a specific material grade, falling back to baseRate. */
export function getRateForMaterial(
  item: PriceListItem,
  grade: MaterialGrade | string | undefined
): number {
  if (item.materialRates && grade) {
    return item.materialRates[grade as MaterialGrade] ?? item.baseRate ?? 0;
  }
  return item.baseRate ?? 0;
}
