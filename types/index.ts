export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
export type ProjectStatus = 'planning' | 'in_progress' | 'completed';
export type TaskStatus = 'open' | 'in_progress' | 'done';
export type PaymentMilestone = '10%' | '30%' | '20%' | '20%' | '20%';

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
  source: 'facebook_ads' | 'whatsapp' | 'referral' | 'other';
  status: LeadStatus;
  lead_score: number;
  budget_range?: string;
  property_type?: 'flat' | 'house' | 'office';
  bhk?: string | number;
  location?: string;
  notes?: string;
  last_contacted_at?: string;
  next_follow_up?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Task {
  id: string;
  entityType: 'lead' | 'project';
  entityId: string;
  title: string;
  assigned_to: string; // userId
  status: 'pending' | 'completed'; // Changed to match Part 4 request
  dueDate: string;
  createdAt: string;
}

export interface SiteVisitDraft {
  id: string;
  leadId: string;
  projectId?: string;
  propertyInfo: {
    type: 'flat' | 'house';
    bhk: number;
    area: number;
    location: string;
  };
  measurements: { room: string; dimensions: string }[];
  media: string[]; // S3 URLs
  requirements: { 
    room: string; 
    wardrobe: boolean;
    kitchen: boolean;
    ceiling: boolean;
    lighting: boolean;
    notes?: string; 
  }[];
  preferences: {
    style: string;
    colors: string[];
    materials: string[];
  };
  budget: { min: number; max: number };
  timeline: string;
  notes: string;
  createdAt: string;
}

export interface Project {
  id: string; // projectId
  leadId: string;
  name: string;
  status: ProjectStatus;
  supervisorId: string;
  createdAt: string;
}

export interface QuotationLineItem {
  id: string;
  room: string;
  item: string;
  material: string;
  cost: number;
}

export interface Quotation {
  id: string;
  projectId: string;
  version: number;
  lineItems: QuotationLineItem[];
  total: number;
  status: 'draft' | 'sent' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Payment {
  id: string;
  projectId: string;
  milestone: PaymentMilestone;
  amount: number;
  status: 'pending' | 'paid';
  invoiceUrl?: string;
  recordedAt?: string;
}
