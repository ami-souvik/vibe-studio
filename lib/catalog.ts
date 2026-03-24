import { CatalogItem } from "@/types";

export const PRODUCT_CATALOG: CatalogItem[] = [
  // KITCHEN
  { id: "k-1", category: "KITCHEN", item: "Lower cabinet", details: "BWP 710 Plywood", defaultUnitPrice: 48114 },
  { id: "k-2", category: "KITCHEN", item: "Eye Level cabinet", details: "BWP 710 Plywood", defaultUnitPrice: 19880 },
  { id: "k-3", category: "KITCHEN", item: "Overhead cabinet", details: "BWP 710 Plywood", defaultUnitPrice: 31920 },
  { id: "k-4", category: "KITCHEN", item: "Painting", details: "Interior standard", isComplimentary: true },
  { id: "k-5", category: "KITCHEN", item: "Necessary lighting", details: "LED profiles", isComplimentary: true },

  // BEDROOM
  { id: "b-1", category: "BEDROOM", item: "Modular wardrobe", details: "MR 303 Plywood", defaultUnitPrice: 46128 },
  { id: "b-2", category: "BEDROOM", item: "Dressing table", details: "MR 303 Plywood", defaultUnitPrice: 15680 },
  { id: "b-3", category: "BEDROOM", item: "Side table", details: "MR 303 Plywood", isComplimentary: true },
  { id: "b-4", category: "BEDROOM", item: "Electric work with fan", details: "Standard wiring", defaultUnitPrice: 6980 },
  { id: "b-5", category: "BEDROOM", item: "Painting", details: "Plastic Emulsion", defaultUnitPrice: 12584 },

  // LIVING & DINING
  { id: "l-1", category: "LIVING & DINING", item: "TV unit", details: "MR Plywood", defaultUnitPrice: 47430 },
  { id: "l-2", category: "LIVING & DINING", item: "Mandir", details: "MR Plywood", defaultUnitPrice: 15300 },
  { id: "l-3", category: "LIVING & DINING", item: "False ceiling", details: "Saint Gobain Gypsum Board", defaultUnitPrice: 32480 },
  { id: "l-4", category: "LIVING & DINING", item: "Electric work with light & fan", details: "Standard wiring", defaultUnitPrice: 14580 },
  { id: "l-5", category: "LIVING & DINING", item: "Painting", details: "Plastic Emulsion", defaultUnitPrice: 25090 },
  { id: "l-6", category: "LIVING & DINING", item: "Dining table & 4 chairs", details: "Solid Wood", defaultUnitPrice: 28680 },
  { id: "l-7", category: "LIVING & DINING", item: "Basin cabinet with mirror", details: "BWP 710 Plywood", defaultUnitPrice: 9120 },
  { id: "l-8", category: "LIVING & DINING", item: "Loft cover", details: "", isComplimentary: true },
  { id: "l-9", category: "LIVING & DINING", item: "Shoe rack", details: "", isComplimentary: true },
  { id: "l-10", category: "LIVING & DINING", item: "Sofa (2 seater)", details: "Premium Fabric", defaultUnitPrice: 29549 },
  { id: "l-11", category: "LIVING & DINING", item: "Diwan bed with storage", details: "MR Plywood", defaultUnitPrice: 21420 },
];
