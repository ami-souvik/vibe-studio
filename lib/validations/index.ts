import { z } from "zod";

export const CreateLeadSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  city: z.string().min(1, "City is required"),
  budgetRange: z.string().optional(),
  propertyType: z.string().optional(),
  source: z.enum(["WEBSITE", "WHATSAPP", "PHONE"]),
});

export const UpdateLeadStatusSchema = z.object({
  id: z.string(),
  status: z.enum(['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST']),
});

export const CreateVendorSchema = z.object({
  name: z.string().min(2, "Name required"),
  type: z.enum(['CONTRACTOR', 'DESIGNER', 'CARPENTER', 'ELECTRICIAN', 'PAINTER', 'PLUMBER', 'OTHER']),
  city: z.string().min(1, "City required"),
  services: z.string().array(),
});

export const CreateProjectSchema = z.object({
  leadId: z.string(),
  name: z.string().min(1, "Project name required"),
  clientName: z.string().min(1, "Client name required"),
  budget: z.number().nonnegative(),
});

export const LineItemSchema = z.object({
  description: z.string().min(1),
  quantity: z.number().positive(),
  unitPrice: z.number().nonnegative(),
});

export const CreateQuotationSchema = z.object({
  projectId: z.string(),
  type: z.enum(['CUSTOMER', 'VENDOR']),
  lineItems: z.array(LineItemSchema),
  version: z.number().int().positive(),
});
