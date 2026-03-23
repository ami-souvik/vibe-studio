import { z } from "zod";

export const leadSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  source: z.string().optional().default("facebook_ads"),
  status: z.enum(["new", "contacted", "qualified", "converted", "lost"]).default("new"),
  lead_score: z.number().optional().default(0),
  notes: z.string().optional()
});

export const projectSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  leadId: z.string().optional(),
  status: z.enum(["planning", "in_progress", "completed"]).default("planning"),
});

export const taskSchema = z.object({
  title: z.string().min(1, "Task title is required"),
  assigned_to: z.string(),
  status: z.enum(["open", "in_progress", "done"]).default("open"),
  dueDate: z.string(),
  projectId: z.string().optional(),
  leadId: z.string().optional(),
});

export const siteVisitSchema = z.object({
  projectId: z.string().optional(),
  leadId: z.string().optional(),
  propertyInfo: z.object({
    type: z.enum(["flat", "house"]),
    bhk: z.number(),
    area: z.number(),
    location: z.string(),
  }),
  measurements: z.array(z.object({ room: z.string(), dimensions: z.string() })),
  media: z.array(z.string()),
  requirements: z.array(z.object({ room: z.string(), items: z.array(z.string()) })),
  preferences: z.object({
    style: z.string(),
    colors: z.array(z.string()),
    materials: z.array(z.string()),
  }),
  budget: z.object({ min: z.number(), max: z.number() }),
  timeline: z.string(),
  notes: z.string(),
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
