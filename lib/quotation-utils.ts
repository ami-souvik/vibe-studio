import { QuotationLineItem } from "@/types";

/**
 * Converts a decimal feet value to a "ft'in\"" string.
 */
export const decimalFeetToFtIn = (decimalFeet: number): string => {
  if (!decimalFeet || isNaN(decimalFeet)) return "0'0\"";
  const feet = Math.floor(decimalFeet);
  const inches = Math.round((decimalFeet - feet) * 12);

  // Handle cases where round(inches) becomes 12
  if (inches === 12) {
    return `${feet + 1}'0\"`;
  }

  return `${feet}'${inches}\"`;
};

/**
 * Parses a dimension string into decimal feet based on the provided unit.
 */
export const parseDimensionToFeet = (dim: string, unit: "ft-in" | "m" | "mm" = "ft-in"): number => {
  if (!dim) return 0;
  const clean = dim.toLowerCase().trim();

  if (unit === "mm") {
    const val = parseFloat(clean);
    return isNaN(val) ? 0 : val / 304.8;
  }

  if (unit === "m") {
    const val = parseFloat(clean);
    return isNaN(val) ? 0 : val * 3.28084;
  }

  // ft-in handling
  // Handle x'y" format or decimal x.y format
  if (clean.includes("'") || clean.includes('"')) {
    const feetMatch = clean.match(/(\d+(?:\.\d+)?)\s*'/);
    const inchMatch = clean.match(/(\d+(?:\.\d+)?)\s*"/);

    const feet = feetMatch ? parseFloat(feetMatch[1]) : 0;
    const inches = inchMatch ? parseFloat(inchMatch[1]) : 0;
    return (isNaN(feet) ? 0 : feet) + (isNaN(inches) ? 0 : inches / 12);
  }

  // If no units, assume decimal feet
  const val = parseFloat(clean);
  return isNaN(val) ? 0 : val;
};

/**
 * Parses a "LxW" spec string and returns:
 * - area: number (in sqft)
 * - preview: string (e.g. "10'2\" x 12'4\"")
 */
export const parseSpecsToFtIn = (
  specs: string,
  unit: "ft-in" | "m" | "mm" = "ft-in"
): {
  area: number;
  preview: string;
} => {
  const cleanSpecs = specs?.trim();
  if (!cleanSpecs) return { area: 1, preview: "" };

  // Support both 'x' and '*' as separators
  const parts = cleanSpecs.toLowerCase().split(/[x*]/);

  if (parts.length === 1) {
    const val = parseDimensionToFeet(parts[0], unit);
    // If it's a single value, it represents the area directly.
    // If parsing fails (text), default to 1.
    const area = val || 1;
    return { area, preview: cleanSpecs };
  }

  const dims = parts.map((p) => parseDimensionToFeet(p, unit));
  // Multiply all segments. If a segment is text/empty (0), treat as 1 for identity.
  const area = dims.reduce((acc, d) => acc * (d || 1), 1);
  const preview = dims.map((d) => (d > 0 ? decimalFeetToFtIn(d) : "-")).join(" x ");

  return {
    area: area > 0 ? area : 1,
    preview: area > 0 ? preview : cleanSpecs,
  };
};

/**
 * Legacy support for older calls
 */
export const parseAreaFromSpecs = (specs: string, unit: "ft-in" | "m" | "mm" = "ft-in"): number => {
  const result = parseSpecsToFtIn(specs, unit);
  return result.area;
};

export const getVendorUnitRate = (item: QuotationLineItem): number => {
  return item.amount || 0;
};

export const getClientUnitRate = (item: QuotationLineItem): number => {
  const amount = item.amount || 0;
  const profitAmount = item.profitAmount || 0;
  return amount + profitAmount;
};

export const getVendorComputedTotal = (item: QuotationLineItem): number => {
  const area = parseAreaFromSpecs(item.size || "");
  const multiplier = area > 0 ? area : 1;
  return (item.amount || 0) * (item.quantity || 1) * multiplier;
};

export const getClientComputedTotal = (item: QuotationLineItem): number => {
  const area = parseAreaFromSpecs(item.size || "");
  const multiplier = area > 0 ? area : 1;
  const amount = item.amount || 0;
  const profitAmount = item.profitAmount || 0;

  return (amount + profitAmount) * (item.quantity || 1) * multiplier;
};

// Deprecated: defaults to client total so existing components don't break
export const getItemComputedTotal = (item: QuotationLineItem): number => {
  return getClientComputedTotal(item);
};
