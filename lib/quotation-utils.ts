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
  if (!specs) return { area: 0, preview: "" };

  // Support both 'x' and '*' as separators
  const parts = specs.toLowerCase().split(/[x*]/);
  if (parts.length !== 2) return { area: 0, preview: "" };

  const lFeet = parseDimensionToFeet(parts[0], unit);
  const wFeet = parseDimensionToFeet(parts[1], unit);

  const area = lFeet * wFeet;
  const preview = `${decimalFeetToFtIn(lFeet)} x ${decimalFeetToFtIn(wFeet)}`;

  return {
    area: area > 0 ? area : 0,
    preview: area > 0 ? preview : "",
  };
};

/**
 * Legacy support for older calls
 */
export const parseAreaFromSpecs = (specs: string, unit: "ft-in" | "m" | "mm" = "ft-in"): number => {
  const result = parseSpecsToFtIn(specs, unit);
  return result.area;
};

export const getItemComputedTotal = (item: QuotationLineItem): number => {
  const area = parseAreaFromSpecs(item.size || "");
  return (item.amount || 0) * (item.quantity || 1) * area;
};
