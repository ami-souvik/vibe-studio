import { z } from "zod";

export const leadSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  email: z.string().email().optional().or(z.literal("")),
  source: z.enum(["facebook_ads", "whatsapp", "referral", "other"]).default("facebook_ads"),
  status: z.enum(["new", "contacted", "qualified", "converted", "lost"]).default("new"),
  lead_score: z.number().optional().default(0),
  budget_range: z.string().optional(),
  property_type: z.enum(["flat", "house", "office"]).optional(),
  bhk: z.union([z.string(), z.number()]).optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
  last_contacted_at: z.string().optional(),
  next_follow_up: z.string().optional(),
});

export const callLogSchema = z.object({
  leadId: z.string(),
  summary: z.string().min(1, "Summary is required"),
  next_step: z.string().min(1, "Next step is required"),
  follow_up_date: z.string().optional().or(z.literal("")),
});

export const taskSchema = z.object({
  entityType: z.enum(["lead", "project"]),
  entityId: z.string(),
  title: z.string().min(1, "Title is required"),
  dueDate: z.string().min(1, "Due date is required"),
  assigned_to: z.string().optional().default("current-user"),
  status: z.enum(["pending", "completed"]).default("pending"),
});

export const projectSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  leadId: z.string().optional(),
  status: z.enum(["planning", "in_progress", "completed"]).default("planning"),
});

export const siteVisitSchema = z.object({
  projectId: z.string().optional(),
  leadId: z.string(),
  propertyInfo: z.object({
    type: z.enum(["flat", "house"]),
    bhk: z.number(),
    area: z.number(),
    location: z.string(),
  }),
  measurements: z.array(z.object({ room: z.string(), dimensions: z.string() })),
  media: z.array(z.string()).optional().default([]),
  requirements: z.array(z.object({ 
    room: z.string(), 
    wardrobe: z.boolean(),
    kitchen: z.boolean(),
    ceiling: z.boolean(),
    lighting: z.boolean(),
    notes: z.string().optional(),
  })),
  preferences: z.object({
    style: z.string(),
    colors: z.array(z.string()),
    materials: z.array(z.string()),
  }),
  budget: z.object({ min: z.number(), max: z.number() }),
  timeline: z.string(),
  notes: z.string().optional().default(""),
});

export const quotationSchema = z.object({
  projectId: z.string(),
  version: z.number(),
  lineItems: z.array(z.object({
    room: z.string(),
    item: z.string(),
    material: z.string(),
    cost: z.number(),
  })),
  total: z.number(),
});

export const paymentSchema = z.object({
  projectId: z.string(),
  milestone: z.enum(["10%", "30%", "20%"]),
  amount: z.number(),
  status: z.enum(["pending", "paid"]),
});
