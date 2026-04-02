export type Role = "ADMIN" | "OPERATIONS";

export interface User {
  id: string;
  email: string;
  role: Role;
  name: string;
  createdAt: string;
}

export type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "CONVERTED" | "LOST";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  city: string;
  budgetRange?: string;
  propertyType?: string;
  source: "WEBSITE" | "WHATSAPP" | "PHONE";
  status: LeadStatus;
  projectId?: string;
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus =
  | "LEAD"
  | "QUOTATION"
  | "CONFIRMED"
  | "EXECUTION"
  | "COMPLETED"
  | "DROPPED";

export interface Project {
  id: string;
  leadId: string;
  name: string;
  clientName: string; // derived from lead
  budget: number;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
}

export type QuoteType = "CUSTOMER" | "VENDOR";
export type QuoteStatus = "DRAFT" | "SENT" | "APPROVED" | "REJECTED";

// Quotation Extended Types
export interface QuoteItem {
  id: string;
  name: string;
  description?: string;
  unitType?: string;
  quantity: number;
  length?: number;
  width?: number;
  unitPrice: number;
  vendorPrice?: number;
  total: number;
}

export interface QuoteSection {
  id: string;
  name: string;
  items: QuoteItem[];
  sectionTotal: number;
}

export interface Quotation {
  id: string;
  projectId: string;
  version: number;
  type: QuoteType;
  sections: QuoteSection[]; // Replaces flat lineItems
  totalAmount: number;
  status: QuoteStatus;
  createdAt: string;
  updatedAt: string;
}

export type InvoiceStatus = "DRAFT" | "SENT" | "PAID" | "PARTIAL" | "CANCELLED";

export interface Invoice {
  id: string;
  projectId: string;
  quotationId?: string;
  invoiceNumber: string;
  sections: QuoteSection[];
  totalAmount: number;
  taxAmount?: number;
  discountAmount?: number;
  grandTotal: number;
  status: InvoiceStatus;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

// Configuration Types
export interface TemplateConfig {
  id: string; // usually 'GLOBAL' or project specific
  headerText: string;
  footerText: string;
  termsConditions: string;
  companyName: string;
  companyTagline: string;
  companyAddress: string;
  companyPhone: string;
  companyEmail: string;
  companyLogoUrl?: string;
}

export interface MasterAppItem {
  id: string;
  categoryId: string; // master section id
  name: string;
  description: string;
  defaultUnitPrice: number;
  defaultVendorPrice?: number;
  unitType: string;
}

export interface MasterAppSection {
  id: string;
  name: string;
}

export type VendorType =
  | "CONTRACTOR"
  | "DESIGNER"
  | "CARPENTER"
  | "ELECTRICIAN"
  | "PAINTER"
  | "PLUMBER"
  | "OTHER";

export interface Vendor {
  id: string;
  name: string;
  type: VendorType;
  city: string;
  services: string[];
  createdAt: string;
  updatedAt: string;
}

export interface RoomData {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  area: number;
}

export interface ComponentData {
  id: string;
  type: "DOOR" | "WINDOW";
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

export interface FloorPlan {
  id: string;
  projectId: string;
  name: string;
  data: {
    rooms: RoomData[];
    components: ComponentData[];
  };
  totalArea: number;
  createdAt: string;
  updatedAt: string;
}
