import { supabase } from "@/lib/db/supabase";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import { z } from "zod";

const hexColor = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color (e.g. #7C6AF7)")
  .optional()
  .default("#F05722");

const orgConfigSchema = z.object({
  accentColor: hexColor,
  companyName: z.string().min(1, "Company name is required"),
  companyTagline: z.string().optional().default(""),
  companyAddress: z.string().optional().default(""),
  companyPhone: z.string().optional().default(""),
  companyEmail: z.string().email().optional().or(z.literal("")).default(""),
  companyLogoUrl: z.string().url().optional().or(z.literal("")).default(""),
  headerText: z.string().optional().default(""),
  footerText: z.string().optional().default(""),
  termsConditions: z.string().optional().default(""),
  agreementText: z.string().optional().default(""),
  paymentMilestones: z
    .array(
      z.object({
        label: z.string().min(1),
        percentage: z.number().min(0).max(100),
      })
    )
    .optional()
    .default([
      { label: "Booking", percentage: 10 },
      { label: "Design Sign-off", percentage: 30 },
      { label: "Material Arrival", percentage: 40 },
      { label: "Completion", percentage: 20 },
    ]),
  masterMaterialDetails: z
    .array(
      z.object({
        id: z.string(),
        material: z.string(),
        quality: z.string(),
        company: z.string(),
      })
    )
    .optional()
    .default([]),
  masterWarrantyDetails: z
    .array(
      z.object({
        id: z.string(),
        material: z.string(),
        warrantyPeriod: z.string(),
        condition: z.string(),
      })
    )
    .optional()
    .default([]),
});

export type OrgConfig = z.infer<typeof orgConfigSchema>;

export async function GET() {
  try {
    const { orgId } = await getSessionWithOrg();

    const { data, error } = await supabase
      .from("organization_settings")
      .select("*")
      .eq("org_id", orgId)
      .maybeSingle();

    if (error || !data) {
      // Return sensible defaults for new orgs
      return Response.json({
        accentColor: "#F05722",
        companyName: "",
        companyTagline: "",
        companyAddress: "",
        companyPhone: "",
        companyEmail: "",
        companyLogoUrl: "",
        headerText: "",
        footerText: "",
        termsConditions:
          "Payment terms: 10% booking, 30% design sign-off, 40% on material arrival, 20% on completion.",
        agreementText: "",
        paymentMilestones: [
          { label: "Booking", percentage: 10 },
          { label: "Design Sign-off", percentage: 30 },
          { label: "Material Arrival", percentage: 40 },
          { label: "Completion", percentage: 20 },
        ],
        masterMaterialDetails: [],
        masterWarrantyDetails: [],
      });
    }

    return Response.json({
      accentColor: data.accent_color,
      companyName: data.company_name,
      companyTagline: data.company_tagline,
      companyAddress: data.company_address,
      companyPhone: data.company_phone,
      companyEmail: data.company_email,
      companyLogoUrl: data.company_logo_url,
      headerText: data.header_text,
      footerText: data.footer_text,
      termsConditions: data.terms_conditions,
      agreementText: data.agreement_text,
      paymentMilestones: data.payment_milestones,
      masterMaterialDetails: data.master_material_details,
      masterWarrantyDetails: data.master_warranty_details,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Org Config error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const body = await req.json();
    const result = orgConfigSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const now = new Date().toISOString();
    const d = result.data;

    const payload = {
      id: orgId,
      org_id: orgId,
      accent_color: d.accentColor,
      company_name: d.companyName,
      company_tagline: d.companyTagline,
      company_address: d.companyAddress,
      company_phone: d.companyPhone,
      company_email: d.companyEmail,
      company_logo_url: d.companyLogoUrl,
      header_text: d.headerText,
      footer_text: d.footerText,
      terms_conditions: d.termsConditions,
      agreement_text: d.agreementText,
      payment_milestones: d.paymentMilestones,
      master_material_details: d.masterMaterialDetails,
      master_warranty_details: d.masterWarrantyDetails,
      updated_at: now,
    };

    const { error } = await supabase
      .from("organization_settings")
      .upsert(payload, { onConflict: "org_id" });

    if (error) {
      console.error("PUT Org Config Supabase error:", error);
      return new Response("Failed to save org config", { status: 500 });
    }

    return Response.json({ ...result.data, updatedAt: now });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("PUT Org Config error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
