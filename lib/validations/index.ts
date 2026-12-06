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

export const taskUpdateSchema = z.object({
  status: z.enum(["open", "done"]).optional(),
  title: z.string().min(1).optional(),
  dueDate: z.string().optional(),
  taskType: z.string().optional(),
  subtasks: z
    .array(
      z.object({
        id: z.string().optional(),
        title: z.string().min(1),
        status: z.enum(["open", "done"]).default("open"),
      })
    )
    .optional(),
  documents: z.array(documentSchema).optional(),
  entityId: z.string().optional(),
  entityType: z.enum(["lead", "project"]).optional(),
  parentPK: z.string().optional(),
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
        optionDimensions: z
          .record(
            z.string(),
            z.object({
              width: z.number().optional(),
              height: z.number().optional(),
              length: z.number().optional(),
            })
          )
          .optional(),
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

export const quotationLineItemSchema = z.object({
  id: z.string(),
  roomName: z.string(),
  item: z.string().min(1, "Item description is required"),
  size: z.string(),
  material: z
    .string()
    .nullish()
    .transform((v) => v ?? undefined),
  details: z
    .string()
    .nullish()
    .transform((v) => v ?? undefined),
  quantity: z.union([z.number(), z.literal("")]).default(""),
  amount: z.number().min(0, "Amount must be positive"),
  profitAmount: z
    .number()
    .nullish()
    .transform((v) => v ?? undefined),
});

export const quotationMaterialDetailSchema = z.object({
  id: z.string(),
  material: z.string(),
  quality: z.string(),
  company: z.string(),
});

export const quotationWarrantyDetailSchema = z.object({
  id: z.string(),
  material: z.string(),
  warrantyPeriod: z.string(),
  condition: z.string(),
});

export const quotationSchema = z.object({
  projectId: z
    .string()
    .nullish()
    .transform((v) => v ?? undefined),
  leadId: z
    .string()
    .nullish()
    .transform((v) => v ?? undefined),
  version: z.number().min(1).default(1),
  lineItems: z.array(quotationLineItemSchema),
  total: z.number().min(0),
  discount: z.number().min(0).default(0),
  finalPrice: z.number().min(0),
  status: z
    .enum(["draft", "sent", "approved", "rejected", "on_hold", "discarded"])
    .default("draft"),
  validUntil: z
    .string()
    .nullish()
    .transform((v) => v ?? ""),
  materialDetails: z
    .array(quotationMaterialDetailSchema)
    .nullish()
    .transform((v) => v ?? undefined),
  warrantyDetails: z
    .array(quotationWarrantyDetailSchema)
    .nullish()
    .transform((v) => v ?? undefined),
});

export const paymentSchema = z.object({
  projectId: z.string(),
  milestone: z.string().min(1, "Milestone is required"),
  amount: z.number().min(0),
  status: z.enum(["pending", "paid"]),
  invoiceUrl: z.string().optional(),
  recordedAt: z.string().optional(),
  notes: z.string().optional(),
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
  receiptUrl: z.string().optional(),
});
