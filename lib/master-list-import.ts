/**
 * master-list-import.ts
 * Helpers for importing / exporting the Master Price List
 * as CSV or XLSX (SheetJS), and syncing from Google Sheets.
 */

import { PriceListItem, WorkCategory, UnitType, WORK_CATEGORIES, UNIT_LABELS } from "./prices";
import { QuotationMaterialDetail, QuotationWarrantyDetail } from "@/types";

// ─── Column definitions ───────────────────────────────────────────────────────

export const IMPORT_COLUMNS = [
  { key: "slNo", label: "SL No", required: true },
  { key: "category", label: "Category", required: true },
  { key: "item", label: "Item Name", required: true },
  { key: "description", label: "Description", required: false },
  { key: "unit", label: "Unit", required: true },
  { key: "MDF", label: "MDF (₹)", required: false },
  { key: "MR_PLY", label: "MR Ply (₹)", required: false },
  { key: "BWR_303", label: "BWR 303 (₹)", required: false },
  { key: "BWP_710", label: "BWP 710 (₹)", required: false },
  { key: "BWP_CENTURY", label: "BWP Century (₹)", required: false },
  { key: "baseRate", label: "Base Rate (₹)", required: false },
  { key: "profitMargin", label: "Profit Margin (%)", required: false },
  { key: "isComplimentary", label: "Complimentary (yes/no)", required: false },
] as const;

export type ImportColumn = (typeof IMPORT_COLUMNS)[number]["key"];

// ─── Sample CSV data ──────────────────────────────────────────────────────────

const SAMPLE_ROWS = [
  {
    slNo: "01",
    category: "CARPENTRY",
    item: "Wardrobe",
    description: "Sliding / hinged doors with internal fittings",
    unit: "SQ_FT",
    MDF: 800,
    MR_PLY: 1000,
    BWR_303: 1100,
    BWP_710: 1300,
    BWP_CENTURY: 2200,
    baseRate: "",
    profitMargin: 15,
    isComplimentary: "no",
  },
  {
    slNo: "02",
    category: "FALSE_CEILING",
    item: "Gypsum Board False Ceiling",
    description: "Saint Gobain / USG Boral, standard",
    unit: "SQ_FT",
    MDF: "",
    MR_PLY: "",
    BWR_303: "",
    BWP_710: "",
    BWP_CENTURY: "",
    baseRate: 125,
    profitMargin: 15,
    isComplimentary: "no",
  },
  {
    slNo: "03",
    category: "CARPENTRY",
    item: "Shoe Rack",
    description: "Complimentary item — included in package",
    unit: "SQ_FT",
    MDF: 400,
    MR_PLY: 600,
    BWR_303: 700,
    BWP_710: 900,
    BWP_CENTURY: 1200,
    baseRate: "",
    profitMargin: "",
    isComplimentary: "yes",
  },
];

/** Returns the valid Category values as a comment string for the sample sheet. */
function buildCategoryNote(): string {
  return WORK_CATEGORIES.map((c) => c.value).join(" | ");
}

function buildUnitNote(): string {
  return Object.keys(UNIT_LABELS).join(" | ");
}

// ─── CSV generation ───────────────────────────────────────────────────────────

function escapeCsv(val: unknown): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function generateSampleCSV(): string {
  const headers = IMPORT_COLUMNS.map((c) => c.label);
  const notes = [
    `# Category values: ${buildCategoryNote()}`,
    `# Unit values: ${buildUnitNote()}`,
    `# For carpentry/kitchen items fill material rate columns; leave Base Rate empty.`,
    `# For all other items fill Base Rate; leave material rate columns empty.`,
    `# Delete these comment rows before importing.`,
  ];
  const rows = SAMPLE_ROWS.map((row) =>
    IMPORT_COLUMNS.map((c) => escapeCsv((row as Record<string, unknown>)[c.key])).join(",")
  );
  return [...notes, headers.join(","), ...rows].join("\n");
}

export function downloadSampleCSV(): void {
  const csv = generateSampleCSV();
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "atelier_master_price_list_template.csv";
  a.click();
  URL.revokeObjectURL(url);
}

// ─── XLSX generation ──────────────────────────────────────────────────────────

export async function downloadSampleXLSX(): Promise<void> {
  const XLSX = await import("xlsx");
  const headers = IMPORT_COLUMNS.map((c) => c.label);
  const dataRows = SAMPLE_ROWS.map((row) =>
    IMPORT_COLUMNS.map((c) => (row as Record<string, unknown>)[c.key] ?? "")
  );
  const wsData = [headers, ...dataRows];
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  // Column widths
  ws["!cols"] = IMPORT_COLUMNS.map((c) =>
    c.key === "item" || c.key === "description"
      ? { wch: 30 }
      : c.key === "category"
        ? { wch: 22 }
        : { wch: 14 }
  );

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Master Price List");

  // Add notes sheet
  const notesData = [
    ["Field", "Required", "Allowed Values / Notes"],
    ["SL No", "Yes", "Any string, e.g. 01, 02a"],
    ["Category", "Yes", buildCategoryNote()],
    ["Item Name", "Yes", "Free text"],
    ["Description", "No", "Spec notes, material details"],
    ["Unit", "Yes", buildUnitNote()],
    ["MDF (₹)", "No", "Rate in INR — for CARPENTRY / MODULAR_KITCHEN only"],
    ["MR Ply (₹)", "No", "Rate in INR — for CARPENTRY / MODULAR_KITCHEN only"],
    ["BWR 303 (₹)", "No", "Rate in INR — for CARPENTRY / MODULAR_KITCHEN only"],
    ["BWP 710 (₹)", "No", "Rate in INR — for CARPENTRY / MODULAR_KITCHEN only"],
    ["BWP Century (₹)", "No", "Rate in INR — for CARPENTRY / MODULAR_KITCHEN only"],
    ["Base Rate (₹)", "No", "Rate in INR — for non-carpentry items"],
    ["Profit Margin (%)", "No", "Number, e.g. 15 = 15%"],
    ["Complimentary (yes/no)", "No", "yes or no"],
  ];
  const wsNotes = XLSX.utils.aoa_to_sheet(notesData);
  wsNotes["!cols"] = [{ wch: 24 }, { wch: 10 }, { wch: 60 }];
  XLSX.utils.book_append_sheet(wb, wsNotes, "Field Guide");

  XLSX.writeFile(wb, "atelier_master_price_list_template.xlsx");
}

// ─── Row parsing ──────────────────────────────────────────────────────────────

/** Maps a header label (from sheet) → our internal key. Case-insensitive. */
function resolveHeader(raw: string): ImportColumn | null {
  const normalized = raw.trim().toLowerCase();
  for (const col of IMPORT_COLUMNS) {
    if (
      col.label.toLowerCase() === normalized ||
      col.key.toLowerCase() === normalized ||
      // tolerate common aliases
      (col.key === "MR_PLY" && ["mr ply", "mr ply (₹)", "mr_ply", "mr"].includes(normalized)) ||
      (col.key === "BWP_CENTURY" &&
        ["century", "bwp century", "bwp century (₹)", "bwp_century"].includes(normalized)) ||
      (col.key === "profitMargin" &&
        ["profit", "margin", "profit margin", "profit margin (%)"].includes(normalized)) ||
      (col.key === "isComplimentary" &&
        ["complimentary", "complimentary (yes/no)", "free"].includes(normalized))
    ) {
      return col.key as ImportColumn;
    }
  }
  return null;
}

function num(val: unknown): number | undefined {
  if (val === "" || val === null || val === undefined) return undefined;
  const n = parseFloat(String(val));
  return isNaN(n) ? undefined : n;
}

function bool(val: unknown): boolean {
  const s = String(val ?? "")
    .toLowerCase()
    .trim();
  return s === "yes" || s === "true" || s === "1";
}

function validCategory(val: string): WorkCategory | null {
  const upper = val.toUpperCase().trim().replace(/\s+/g, "_");
  const found = WORK_CATEGORIES.find(
    (c) => c.value === upper || c.label.toUpperCase() === val.toUpperCase().trim()
  );
  return found ? found.value : null;
}

function validUnit(val: string): UnitType | null {
  const map: Record<string, UnitType> = {
    SQ_FT: "SQ_FT",
    SQFT: "SQ_FT",
    "SQ.FT.": "SQ_FT",
    "SQ FT": "SQ_FT",
    RFT: "RFT",
    "RUNNING FEET": "RFT",
    PER_PC: "PER_PC",
    "PER PC": "PER_PC",
    "PER PIECE": "PER_PC",
    PIECE: "PER_PC",
    LUMP_SUM: "LUMP_SUM",
    "LUMP SUM": "LUMP_SUM",
    LS: "LUMP_SUM",
  };
  return map[val.toUpperCase().trim()] || null;
}

export interface ParseResult<T = unknown> {
  items: T[];
  errors: { row: number; message: string }[];
  skipped: number;
}

function parseRows(headers: ImportColumn[], dataRows: unknown[][]): ParseResult {
  const items: PriceListItem[] = [];
  const errors: { row: number; message: string }[] = [];
  let skipped = 0;

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i];
    const rowNum = i + 2; // 1-indexed, +1 for header

    // Skip comment rows and blank rows
    const firstCell = String(row[0] ?? "").trim();
    if (!firstCell || firstCell.startsWith("#")) {
      skipped++;
      continue;
    }

    const get = (key: ImportColumn): unknown => {
      const idx = headers.indexOf(key);
      return idx >= 0 ? row[idx] : undefined;
    };

    const rawCategory = String(get("category") ?? "").trim();
    const rawUnit = String(get("unit") ?? "").trim();
    const rawItem = String(get("item") ?? "").trim();

    if (!rawItem) {
      skipped++;
      continue;
    }

    const category = validCategory(rawCategory);
    if (!category) {
      errors.push({ row: rowNum, message: `Unknown category: "${rawCategory}"` });
      continue;
    }

    const unit = validUnit(rawUnit);
    if (!unit) {
      errors.push({ row: rowNum, message: `Unknown unit: "${rawUnit}"` });
      continue;
    }

    const mdf = num(get("MDF"));
    const mrPly = num(get("MR_PLY"));
    const bwr = num(get("BWR_303"));
    const bwp710 = num(get("BWP_710"));
    const century = num(get("BWP_CENTURY"));
    const baseRate = num(get("baseRate"));
    const hasMaterial = [mdf, mrPly, bwr, bwp710, century].some((v) => v !== undefined);

    const item: PriceListItem = {
      id: Math.random().toString(36).substr(2, 9),
      slNo: String(get("slNo") ?? rowNum).trim(),
      category,
      item: rawItem,
      description: String(get("description") ?? "").trim() || undefined,
      unit,
      ...(hasMaterial
        ? {
            materialRates: {
              ...(mdf !== undefined && { MDF: mdf }),
              ...(mrPly !== undefined && { MR_PLY: mrPly }),
              ...(bwr !== undefined && { BWR_303: bwr }),
              ...(bwp710 !== undefined && { BWP_710: bwp710 }),
              ...(century !== undefined && { BWP_CENTURY: century }),
            },
          }
        : {}),
      ...(baseRate !== undefined && { baseRate }),
      ...(num(get("profitMargin")) !== undefined && { profitMargin: num(get("profitMargin")) }),
      ...(bool(get("isComplimentary")) && { isComplimentary: true }),
    };

    items.push(item);
  }

  return { items, errors, skipped };
}

// ─── File parsing (CSV + XLSX) ────────────────────────────────────────────────

export async function parseFile(
  file: File,
  type: "prices" | "materials" | "warranties" = "prices"
): Promise<ParseResult> {
  const XLSX = await import("xlsx");
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: "array" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const raw: unknown[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });

  // Find first non-comment header row
  const headerRowIdx = raw.findIndex(
    (row) => row.length > 0 && !String(row[0]).trim().startsWith("#")
  );
  if (headerRowIdx < 0)
    return { items: [], errors: [{ row: 1, message: "No header row found" }], skipped: 0 };

  const rawHeaders = (raw[headerRowIdx] as unknown[]).map((h) => String(h).trim());

  if (type === "prices") {
    const headers = rawHeaders.map((h) => resolveHeader(h)).filter(Boolean) as ImportColumn[];
    if (headers.length < 3) {
      return {
        items: [],
        errors: [
          {
            row: 1,
            message:
              "Could not recognise column headers. Download the sample template for the correct format.",
          },
        ],
        skipped: 0,
      };
    }
    const dataRows = raw.slice(headerRowIdx + 1) as unknown[][];
    return parseRows(headers, dataRows);
  }

  const dataRows = raw.slice(headerRowIdx + 1) as unknown[][];
  if (type === "materials") {
    return parseMaterialRows(rawHeaders, dataRows);
  } else {
    return parseWarrantyRows(rawHeaders, dataRows);
  }
}

// ─── Google Sheets sync ───────────────────────────────────────────────────────

/** Extract sheet ID from any Google Sheets URL */
export function extractSheetId(url: string): string | null {
  const m = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  return m ? m[1] : null;
}

/** Extract gid (tab) from URL */
export function extractGid(url: string): string {
  const m = url.match(/[?&#]gid=(\d+)/);
  return m ? m[1] : "0";
}

/** Fetch sheet as CSV via Google's export endpoint */
export async function fetchGoogleSheet(
  sheetUrl: string,
  type: "prices" | "materials" | "warranties" = "prices"
): Promise<ParseResult> {
  const id = extractSheetId(sheetUrl);
  if (!id) {
    return {
      items: [],
      errors: [
        {
          row: 0,
          message:
            "Invalid Google Sheets URL. It should look like: https://docs.google.com/spreadsheets/d/...",
        },
      ],
      skipped: 0,
    };
  }

  const gid = extractGid(sheetUrl);
  const csvUrl = `/api/sheets-proxy?id=${id}&gid=${gid}`;

  let csv: string;
  try {
    const res = await fetch(csvUrl);
    if (!res.ok) {
      const msg =
        res.status === 403
          ? 'Sheet is not public. Set sharing to "Anyone with the link can view" and try again.'
          : `Failed to fetch sheet (HTTP ${res.status}).`;
      return { items: [], errors: [{ row: 0, message: msg }], skipped: 0 };
    }
    csv = await res.text();
  } catch {
    return {
      items: [],
      errors: [{ row: 0, message: "Network error fetching the sheet. Check your connection." }],
      skipped: 0,
    };
  }

  const XLSX = await import("xlsx");
  const wb = XLSX.read(csv, { type: "string" });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const raw: unknown[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });

  const headerRowIdx = raw.findIndex(
    (row) => row.length > 0 && !String(row[0]).trim().startsWith("#")
  );
  if (headerRowIdx < 0)
    return { items: [], errors: [{ row: 1, message: "No header row found" }], skipped: 0 };

  const rawHeaders = (raw[headerRowIdx] as unknown[]).map((h) => String(h).trim());

  if (type === "prices") {
    const headers = rawHeaders.map((h) => resolveHeader(h)).filter(Boolean) as ImportColumn[];

    if (headers.length < 3) {
      return {
        items: [],
        errors: [
          {
            row: 1,
            message:
              "Could not match column headers. Make sure your sheet uses the Atelier template column names.",
          },
        ],
        skipped: 0,
      };
    }
    const dataRows = raw.slice(headerRowIdx + 1) as unknown[][];
    return parseRows(headers, dataRows);
  }

  const dataRows = raw.slice(headerRowIdx + 1) as unknown[][];
  if (type === "materials") {
    return parseMaterialRows(rawHeaders, dataRows);
  } else {
    return parseWarrantyRows(rawHeaders, dataRows);
  }
}

// ─── Material & Warranty specific logic ───────────────────────────────────────

export const MATERIAL_COLUMNS = [
  { key: "material", label: "MATERIAL", required: true },
  { key: "quality", label: "QUALITY", required: false },
  { key: "company", label: "COMPANY", required: false },
] as const;

export const WARRANTY_COLUMNS = [
  { key: "material", label: "MATERIAL", required: true },
  { key: "warrantyPeriod", label: "WARRANTY PERIOD", required: false },
  { key: "condition", label: "CONDITION", required: false },
] as const;

export function downloadMaterialSampleCSV(): void {
  const headers = MATERIAL_COLUMNS.map((c) => c.label);
  const rows = [
    ["Laminates", "1mm inner side...", "Greenlam/Merino"],
    ["Plywood", "18mm BWP", "Century"],
  ];
  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "atelier_master_material_template.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadMaterialSampleXLSX(): Promise<void> {
  const XLSX = await import("xlsx");
  const headers = MATERIAL_COLUMNS.map((c) => c.label);
  const rows = [
    ["Laminates", "1mm inner side...", "Greenlam/Merino"],
    ["Plywood", "18mm BWP", "Century"],
  ];
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  ws["!cols"] = [{ wch: 30 }, { wch: 40 }, { wch: 30 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Materials");
  XLSX.writeFile(wb, "atelier_master_material_template.xlsx");
}

export function downloadWarrantySampleCSV(): void {
  const headers = WARRANTY_COLUMNS.map((c) => c.label);
  const rows = [
    ["Kitchen Cabinets", "10 years", "Manufacturing defect only"],
    ["Hardware", "5 years", "Rust/Corrosion"],
  ];
  const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "atelier_master_warranty_template.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export async function downloadWarrantySampleXLSX(): Promise<void> {
  const XLSX = await import("xlsx");
  const headers = WARRANTY_COLUMNS.map((c) => c.label);
  const rows = [
    ["Kitchen Cabinets", "10 years", "Manufacturing defect only"],
    ["Hardware", "5 years", "Rust/Corrosion"],
  ];
  const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
  ws["!cols"] = [{ wch: 30 }, { wch: 20 }, { wch: 40 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Warranties");
  XLSX.writeFile(wb, "atelier_master_warranty_template.xlsx");
}

function parseMaterialRows(
  rawHeaders: string[],
  dataRows: unknown[][]
): ParseResult<QuotationMaterialDetail> {
  const items: QuotationMaterialDetail[] = [];
  const errors: { row: number; message: string }[] = [];
  let skipped = 0;

  const matIdx = rawHeaders.findIndex((h) => h.toLowerCase().includes("material"));
  const qualIdx = rawHeaders.findIndex(
    (h) => h.toLowerCase().includes("quality") || h.toLowerCase().includes("thickness")
  );
  const compIdx = rawHeaders.findIndex((h) => h.toLowerCase().includes("company"));

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i];
    if (row.length === 0 || !String(row[0]).trim()) {
      skipped++;
      continue;
    }
    const material = matIdx >= 0 ? String(row[matIdx] ?? "").trim() : "";
    if (!material) {
      skipped++;
      continue;
    }
    items.push({
      id: Math.random().toString(36).substr(2, 9),
      material,
      quality: qualIdx >= 0 ? String(row[qualIdx] ?? "").trim() : "",
      company: compIdx >= 0 ? String(row[compIdx] ?? "").trim() : "",
    });
  }
  return { items, errors, skipped };
}

function parseWarrantyRows(
  rawHeaders: string[],
  dataRows: unknown[][]
): ParseResult<QuotationWarrantyDetail> {
  const items: QuotationWarrantyDetail[] = [];
  const errors: { row: number; message: string }[] = [];
  let skipped = 0;

  const matIdx = rawHeaders.findIndex((h) => h.toLowerCase().includes("material"));
  const perIdx = rawHeaders.findIndex((h) => h.toLowerCase().includes("period"));
  const condIdx = rawHeaders.findIndex((h) => h.toLowerCase().includes("condition"));

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i];
    if (row.length === 0 || !String(row[0]).trim()) {
      skipped++;
      continue;
    }
    const material = matIdx >= 0 ? String(row[matIdx] ?? "").trim() : "";
    if (!material) {
      skipped++;
      continue;
    }
    items.push({
      id: Math.random().toString(36).substr(2, 9),
      material,
      warrantyPeriod: perIdx >= 0 ? String(row[perIdx] ?? "").trim() : "",
      condition: condIdx >= 0 ? String(row[condIdx] ?? "").trim() : "",
    });
  }
  return { items, errors, skipped };
}
