export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
export type ProjectStatus = 'planning' | 'in_progress' | 'completed';
export type TaskStatus = 'open' | 'in_progress' | 'done';
export type PaymentMilestone = '10%' | '30%' | '20%' | '20%' | '20%';

export interface Lead {
  id: string; // leadId
  name: string;
  phone: string;
  source: string; // default: 'facebook_ads'
  status: LeadStatus;
  lead_score: number;
  last_contacted_at: string;
  call_summaries: string[];
  createdAt: string;
}

export interface Task {
  id: string;
  projectId?: string;
  leadId?: string;
  title: string;
  assigned_to: string; // userId
  status: TaskStatus;
  dueDate: string;
  subtasks: { id: string; title: string; status: TaskStatus }[];
}

export interface SiteVisitDraft {
  id: string;
  propertyInfo: {
    type: 'flat' | 'house';
    bhk: number;
    area: number;
    location: string;
  };
  measurements: { room: string; dimensions: string }[];
  media: string[]; // S3 URLs
  requirements: { room: string; items: string[] }[];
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
