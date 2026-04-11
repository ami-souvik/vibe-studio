import { z } from "zod";

export const documentSchema = z.object({
  id: z.string(),
  name: z.string(),
  s3Key: z.string(),
  url: z.string().optional(),
  uploadedAt: z.string(),
});

export const leadSchema = z.object({
  name: z.string().min(1, "Name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  email: z.string().email().optional().or(z.literal("")),
  source: z.enum(["facebook_ads", "whatsapp", "referral", "other"]).default("facebook_ads"),
  status: z.enum(["new", "contacted", "qualified", "converted", "rejected"]).default("new"),
  lead_score: z.number().optional().default(0),
  property_type: z.enum(["flat", "house", "office"]).optional(),
  bhk: z.union([z.string(), z.number()]).optional(),
  location: z.string().optional(),
  notes: z.string().optional(),
  last_contacted_at: z.string().optional(),
  next_follow_up: z.string().optional(),
  documents: z.array(documentSchema).optional().default([]),
  rejected_reason: z.string().optional(),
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
  status: z.enum(["open", "done"]).default("open"),
  subtasks: z
    .array(
      z.object({
        title: z.string().min(1),
        status: z.enum(["open", "done"]).default("open"),
      })
    )
    .optional()
    .default([]),
  notes: z.string().optional(),
  documents: z.array(documentSchema).optional().default([]),
});

export const projectSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  leadId: z.string().optional(),
  siteVisitId: z.string().optional(),
  status: z.enum(["planning", "in_progress", "completed"]).default("planning"),
  supervisorId: z.string().optional(),
  documents: z.array(documentSchema).optional().default([]),
});

export const siteVisitSchema = z.object({
  projectId: z.string().optional(),
  leadId: z.string(),
  propertyInfo: z.object({
    type: z.enum(["flat", "house"]),
    bhk: z.number(),
    area: z.number(),
    location: z.string().min(1, "Location is required"),
  }),
  measurements: z.array(
    z.object({
      room: z.string(),
      dimensions: z.string(),
      unit: z.enum(["ft-in", "m", "mm"]),
      category: z.enum(["Room", "Kitchen", "Bathroom", "Other", "Custom"]),
      dimFtIn: z.string().optional(),
      sqft: z.number().optional(),
      requirements: z.object({
        options: z.array(z.string()),
        notes: z.string().optional(),
      }),
    })
  ),
  media: z.array(z.string()).optional().default([]),
  preferences: z.object({
    style: z.string(),
    colors: z.array(z.string()),
    materials: z.array(z.string()),
  }),
  timeline: z.string(),
  notes: z.string().optional().default(""),
  documents: z.array(documentSchema).optional().default([]),
});

export const quotationSchema = z.object({
  projectId: z.string(),
  version: z.number(),
  lineItems: z.array(
    z.object({
      room: z.string(),
      item: z.string(),
      material: z.string(),
      cost: z.number(),
    })
  ),
  total: z.number(),
});

export const paymentSchema = z.object({
  projectId: z.string(),
  milestone: z.enum(["10%", "30%", "20%"]),
  amount: z.number(),
  status: z.enum(["pending", "paid"]),
});

export const vendorSchema = z.object({
  name: z.string().min(1, "Vendor name is required"),
  contactPerson: z.string().min(1, "Contact person is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  email: z.string().email().optional().or(z.literal("")),
  category: z.string().min(1, "Category is required"),
  address: z.string().optional(),
  gstNumber: z.string().optional(),
  notes: z.string().optional(),
});

export const inventorySchema = z.object({
  name: z.string().min(1, "Item name is required"),
  category: z.string().min(1, "Category is required"),
  unit: z.string().min(1, "Unit is required"),
  stockLevel: z.number().min(0, "Stock level cannot be negative"),
  minStockLevel: z.number().min(0, "Minimum stock level cannot be negative"),
  unitPrice: z.number().min(0, "Unit price cannot be negative"),
  vendorId: z.string().optional(),
  notes: z.string().optional(),
});

export const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  category: z.enum(["OPERATIONAL", "MARKETING", "PROJECT"]),
  subCategory: z.string().min(1, "Sub category is required"),
  amount: z.number(),
  date: z.string().min(1, "Date is required"),
  description: z.string().optional().or(z.literal("")),
  projectId: z.string().optional().or(z.literal("")),
});
