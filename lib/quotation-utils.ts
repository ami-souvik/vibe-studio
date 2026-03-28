import { QuotationLineItem } from "@/types";

export const parseAreaFromSpecs = (specs: string): number => {
  if (!specs) return 1;
  const parts = specs.toLowerCase().split("x");
  if (parts.length !== 2) return 1;

  const parseDim = (dim: string): number => {
    const feetMatch = dim.match(/(\d+)\s*'/);
    const inchMatch = dim.match(/(\d+)\s*"/);
    const feet = feetMatch ? parseFloat(feetMatch[1]) : 0;
    const inches = inchMatch ? parseFloat(inchMatch[1]) : 0;
    return feet + inches / 12;
  };

  const area = parseDim(parts[0]) * parseDim(parts[1]);
  return area > 0 ? area : 1;
};

export const getItemComputedTotal = (item: QuotationLineItem): number => {
  const area = parseAreaFromSpecs(item.size || "");
  return (item.amount || 0) * (item.quantity || 1) * area;
};
