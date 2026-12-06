import { supabase } from "@/lib/db/supabase";
import { quotationSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const body = await req.json();
    const result = quotationSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;

    if (!data.projectId && !data.leadId) {
      return Response.json({ error: "projectId or leadId is required" }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newQuotation = {
      id,
      org_id: orgId,
      project_id: data.projectId || null,
      lead_id: data.leadId || null,
      version: data.version || 1,
      line_items: data.lineItems || [],
      total: data.total || 0,
      discount: data.discount || 0,
      final_price: data.finalPrice || 0,
      total_amount: data.finalPrice || data.total || 0,
      valid_until: data.validUntil || null,
      material_details: data.materialDetails || [],
      warranty_details: data.warrantyDetails || [],
      status: data.status || "draft",
      created_at: now,
      updated_at: now,
    };

    const { error } = await supabase.from("quotations").insert(newQuotation);
    if (error) {
      console.error("POST Quotation Supabase error:", error);
      return new Response("Failed to save quotation", { status: 500 });
    }

    return Response.json({
      ...newQuotation,
      projectId: newQuotation.project_id,
      leadId: newQuotation.lead_id,
      lineItems: newQuotation.line_items,
      finalPrice: newQuotation.final_price,
      validUntil: newQuotation.valid_until,
      materialDetails: newQuotation.material_details,
      warrantyDetails: newQuotation.warranty_details,
      totalAmount: newQuotation.total_amount,
      createdAt: newQuotation.created_at,
      updatedAt: newQuotation.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Quotation error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");
    const leadId = searchParams.get("leadId");

    let query = supabase
      .from("quotations")
      .select("*")
      .eq("org_id", orgId)
      .order("created_at", { ascending: false });

    if (projectId) query = query.eq("project_id", projectId);
    if (leadId) query = query.eq("lead_id", leadId);

    const { data, error } = await query;
    if (error) {
      console.error("GET Quotation Supabase error:", error);
      return new Response("Failed to fetch quotations", { status: 500 });
    }

    const items = (data || []).map((item) => ({
      ...item,
      projectId: item.project_id,
      leadId: item.lead_id,
      lineItems: item.line_items || [],
      finalPrice: Number(item.final_price ?? item.total_amount ?? item.total ?? 0),
      total: Number(item.total ?? item.total_amount ?? 0),
      discount: Number(item.discount ?? 0),
      validUntil: item.valid_until ?? "",
      materialDetails: Array.isArray(item.material_details) ? item.material_details : [],
      warrantyDetails: Array.isArray(item.warranty_details) ? item.warranty_details : [],
      totalAmount: Number(item.total_amount ?? item.final_price ?? 0),
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));

    return Response.json(items);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Quotation error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
