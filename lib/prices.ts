export type MaterialType = "MDF" | "MR" | "BWR_303" | "BWP_710" | "BWP_CENTURY";

export interface PriceListItem {
  id: string;
  slNo: string;
  item: string;
  type: "PER_SQFT" | "PER_PC" | "FIXED";
  rates: {
    MDF?: number;
    MR?: number;
    BWR_303?: number;
    BWP_710?: number;
    BWP_CENTURY?: number;
    FIXED?: number;
  };
  profitAmount?: number;
}

export const INITIAL_PRICE_LIST: PriceListItem[] = [
  {
    id: "1",
    slNo: "01",
    item: "WARDROBE",
    type: "PER_SQFT",
    rates: { MDF: 800, MR: 1000, BWR_303: 1100, BWP_710: 1300, BWP_CENTURY: 2200 },
    profitAmount: 0,
  },
  {
    id: "2",
    slNo: "02",
    item: "KING SIZE BED (6x7)",
    type: "PER_PC",
    rates: { MDF: 20360, MR: 31360, BWR_303: 40360, BWP_710: 48360, BWP_CENTURY: 56360 },
  },
  {
    id: "3",
    slNo: "02b",
    item: "QUEEN SIZE BED (5x6)",
    type: "PER_PC",
    rates: { MDF: 17360, MR: 28360, BWR_303: 37360, BWP_710: 45360, BWP_CENTURY: 53360 },
  },
  {
    id: "4",
    slNo: "03",
    item: "DRESSING UNIT",
    type: "PER_SQFT",
    rates: { MDF: 500, MR: 800, BWR_303: 900, BWP_710: 1000, BWP_CENTURY: 1100 },
  },
  {
    id: "5",
    slNo: "07",
    item: "SIDE TABLE (2 pcs)",
    type: "PER_PC",
    rates: { MDF: 4000, MR: 8000, BWR_303: 10000, BWP_710: 12000, BWP_CENTURY: 15000 },
  },
  {
    id: "6",
    slNo: "08",
    item: "BAR UNIT",
    type: "PER_SQFT",
    rates: { MDF: 800, MR: 1000, BWR_303: 1100, BWP_710: 1300, BWP_CENTURY: 2200 },
  },
  {
    id: "7",
    slNo: "04",
    item: "PUJA UNIT (MANDIR)",
    type: "PER_SQFT",
    rates: { MDF: 500, MR: 700, BWR_303: 800, BWP_710: 1100, BWP_CENTURY: 1600 },
  },
  {
    id: "8",
    slNo: "05",
    item: "SOFA (CUM BED)",
    type: "PER_PC",
    rates: { MDF: 25080, MR: 25080, BWR_303: 31080, BWP_710: 35280, BWP_CENTURY: 43980 },
  },
  {
    id: "9",
    slNo: "06",
    item: "CENTER TABLE",
    type: "PER_PC",
    rates: { MDF: 5000, MR: 8000, BWR_303: 10000, BWP_710: 12000, BWP_CENTURY: 15000 },
  },
  {
    id: "10",
    slNo: "07",
    item: "TV UNIT",
    type: "PER_SQFT",
    rates: { MDF: 500, MR: 800, BWR_303: 900, BWP_710: 1100, BWP_CENTURY: 1250 },
  },
  {
    id: "11",
    slNo: "04b",
    item: "DINNING TABLE WITH 6pcs CHAIRS",
    type: "PER_PC",
    rates: { MDF: 16600, MR: 26680, BWR_303: 34680, BWP_710: 41680, BWP_CENTURY: 49680 },
  },
  {
    id: "12",
    slNo: "05b",
    item: "CROCKERY UNIT",
    type: "PER_SQFT",
    rates: { MDF: 800, MR: 1000, BWR_303: 1100, BWP_710: 1300, BWP_CENTURY: 2200 },
  },
  {
    id: "13",
    slNo: "04c",
    item: "LOWER CABINET",
    type: "PER_SQFT",
    rates: { MDF: 900, MR: 1100, BWR_303: 1200, BWP_710: 1400, BWP_CENTURY: 2400 },
  },
  {
    id: "14",
    slNo: "05c",
    item: "EYE LEVEL CABINET",
    type: "PER_SQFT",
    rates: { MDF: 500, MR: 800, BWR_303: 900, BWP_710: 1200, BWP_CENTURY: 1600 },
  },
  {
    id: "15",
    slNo: "06b",
    item: "OVER HEAD CABINET",
    type: "PER_SQFT",
    rates: { MDF: 800, MR: 1000, BWR_303: 1100, BWP_710: 1300, BWP_CENTURY: 2200 },
  },
  {
    id: "16",
    slNo: "04d",
    item: "ELECTRIC WORK WITH FAN & LIGHT",
    type: "FIXED",
    rates: { FIXED: 0 }, // Standard rate to be filled
  },
  {
    id: "17",
    slNo: "05d",
    item: "FALSE CEILING",
    type: "PER_SQFT",
    rates: { FIXED: 125 },
  },
  {
    id: "18",
    slNo: "06c",
    item: "PAINT",
    type: "PER_SQFT",
    rates: { FIXED: 25 },
  },
  {
    id: "19",
    slNo: "01b",
    item: "DOOR & WINDOW PANELING AND FILMING",
    type: "FIXED",
    rates: { FIXED: 5750 },
  },
  {
    id: "20",
    slNo: "02c",
    item: "BATHROOM GLASS (1pc)",
    type: "PER_PC",
    rates: { FIXED: 16500 },
  },
  {
    id: "21",
    slNo: "03b",
    item: "ENTRY WALL",
    type: "PER_SQFT",
    rates: { FIXED: 330 },
  },
];
