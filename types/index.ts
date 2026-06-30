export type LeadStatus = "new" | "contacted" | "qualified" | "converted" | "rejected";
export type ProjectStatus = "planning" | "in_progress" | "completed";
export type TaskStatus = "open" | "in_progress" | "done";
export type PaymentMilestone = "10%" | "30%" | "20%" | "20%" | "20%";

export interface DocumentItem {
  id: string;
  name: string;
  s3Key: string;
  url?: string;
  uploadedAt: string;
}

export interface CallLog {
  id: string; // generated at creation
  leadId: string;
  date: string;
  summary: string;
  next_step: string;
  follow_up_date?: string;
}

export interface Lead {
  id: string; // leadId
  name: string;
  phone: string;
  email?: string;
  source: "facebook_ads" | "whatsapp" | "referral" | "other";
  status: LeadStatus;
  lead_score: number;
  property_type?: "flat" | "house" | "office";
  bhk?: string | number;
  location?: string;
  notes?: string;
  last_contacted_at?: string;
  next_follow_up?: string;
  projectId?: string; // set when lead is converted to a project
  createdAt: string;
  updatedAt?: string;
  documents?: DocumentItem[];
  rejected_reason?: string;
}

export interface Task {
  id: string;
  entityType: "lead" | "project";
  entityId: string;
  title: string;
  assigned_to: string; // userId
  status: TaskStatus;
  dueDate: string;
  taskType?: "Follow-up" | "Negotiation" | "Quotation" | "Site Visit" | "Design" | "Other";
  subtasks?: {
    id: string;
    title: string;
    status: TaskStatus;
  }[];
  createdAt: string;
  documents?: DocumentItem[];
}

export type MeasurementUnit = "ft-in" | "m" | "mm";

export interface SiteVisitDraft {
  id: string;
  leadId: string;
  projectId?: string;
  propertyInfo: {
    type: "flat" | "house";
    bhk: number;
    area: number;
    location: string;
  };
  measurements: {
    room: string;
    dimensions: string;
    unit: MeasurementUnit;
    category: "Room" | "Kitchen" | "Bathroom" | "Other" | "Custom";
    dimFtIn?: string;
    sqft?: number;
    requirements: {
      options: string[];
      optionDimensions?: Record<string, { width?: number; height?: number; length?: number }>;
      notes: string;
    };
  }[];
  media: string[]; // S3 URLs
  preferences: {
    style: string;
    colors: string[];
    materials: string[];
  };
  timeline: string;
  notes: string;
  createdAt: string;
  documents?: DocumentItem[];
}

export interface Project {
  id: string; // projectId
  leadId: string;
  name: string;
  status: ProjectStatus;
  supervisorId: string;
  createdAt: string;
  documents?: DocumentItem[];
}

// CatalogItem is now an alias for the master PriceListItem.
// Import PriceListItem from @/lib/prices for full type; this is kept for legacy compatibility.
export interface CatalogItem {
  id: string;
  category: string; // WorkCategory value
  item: string;
  description?: string;
  unit?: string; // UnitType value
  baseRate?: number;
  materialRates?: Record<string, number>;
  profitMargin?: number;
  isComplimentary?: boolean;
}

export interface QuotationLineItem {
  id: string;
  roomName: string; // e.g. "Kitchen", "Bedroom 1"
  item: string;
  size: string;
  material?: string; // e.g. "MDF", "MR", "BWP_710"
  details?: string;
  quantity: number | "";
  amount: number; // vendor cost per unit
  profitAmount?: number;
}

export interface QuotationMaterialDetail {
  id: string;
  material: string;
  quality: string;
  company: string;
}

export interface QuotationWarrantyDetail {
  id: string;
  material: string;
  warrantyPeriod: string;
  condition: string;
}

export interface Quotation {
  id: string;
  projectId?: string;
  leadId?: string;
  version: number;
  lineItems: QuotationLineItem[];
  total: number;
  discount: number;
  finalPrice: number;
  status: "draft" | "sent" | "approved" | "rejected" | "on_hold" | "discarded";
  validUntil: string;
  createdAt: string;
  materialDetails?: QuotationMaterialDetail[];
  warrantyDetails?: QuotationWarrantyDetail[];
}

export interface Payment {
  id: string;
  projectId: string;
  milestone: PaymentMilestone;
  amount: number;
  status: "pending" | "paid";
  invoiceUrl?: string;
  recordedAt?: string;
  notes?: string;
}

export interface Vendor {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email?: string;
  category: string;
  address?: string;
  gstNumber?: string;
  notes?: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  stockLevel: number;
  minStockLevel: number;
  unitPrice: number;
  vendorId?: string;
  notes?: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  userId: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  toolCall?: {
    name: string;
    arguments: string;
    status: "executing" | "success" | "failed";
  };
  toolResult?: unknown;
}

export type TransactionType = "income" | "expense";

export const FINANCE_CATEGORIES = {
  OPERATIONAL: [
    "Official Documentation",
    "Buying Asset",
    "Employee Salary",
    "Transport Allowance",
    "Maintenance",
    "Misc.",
  ],
  MARKETING: ["Facebook Boost", "Digital Marketing", "Transport Allowance", "Printing"],
  PROJECT: [
    "Design Charges",
    "Client Payment",
    "Material Expense",
    "Vendor Payment",
    "Labour Contractor Payment",
    "Transport Allowance",
    "Refreshment",
    "Misc.",
  ],
} as const;

export interface Transaction {
  id: string;
  date: string;
  type: TransactionType;
  category: keyof typeof FINANCE_CATEGORIES;
  subCategory: string;
  amount: number;
  description?: string;
  projectId?: string;
  recordedBy: string;
  createdAt: string;
}
