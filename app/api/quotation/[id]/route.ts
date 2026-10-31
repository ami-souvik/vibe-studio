import { supabase } from "@/lib/db/supabase";
import { getSessionWithOrg } from "@/lib/auth/tenant";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { data, error } = await supabase
      .from("quotations")
      .select("*")
      .eq("id", id)
      .eq("org_id", orgId)
      .single();

    if (error || !data) {
      return new Response("Not Found", { status: 404 });
    }

    return Response.json({
      ...data,
      projectId: data.project_id,
      leadId: data.lead_id,
      lineItems: data.line_items || [],
      finalPrice: Number(data.final_price ?? data.total_amount ?? data.total ?? 0),
      total: Number(data.total ?? data.total_amount ?? 0),
      discount: Number(data.discount ?? 0),
      validUntil: data.valid_until,
      materialDetails: data.material_details,
      warrantyDetails: data.warranty_details,
      totalAmount: Number(data.total_amount ?? data.final_price ?? 0),
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Quotation by ID error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;
    const body = await req.json();

    const now = new Date().toISOString();

    const updatePayload: Record<string, unknown> = { updated_at: now };
    if (body.projectId !== undefined) updatePayload.project_id = body.projectId;
    if (body.leadId !== undefined) updatePayload.lead_id = body.leadId;
    if (body.version !== undefined) updatePayload.version = body.version;
    if (body.lineItems !== undefined) updatePayload.line_items = body.lineItems;
    if (body.total !== undefined) updatePayload.total = body.total;
    if (body.discount !== undefined) updatePayload.discount = body.discount;
    if (body.finalPrice !== undefined) {
      updatePayload.final_price = body.finalPrice;
      updatePayload.total_amount = body.finalPrice;
    }
    if (body.totalAmount !== undefined && body.finalPrice === undefined) {
      updatePayload.total_amount = body.totalAmount;
      updatePayload.final_price = body.totalAmount;
    }
    if (body.validUntil !== undefined) updatePayload.valid_until = body.validUntil;
    if (body.materialDetails !== undefined) updatePayload.material_details = body.materialDetails;
    if (body.warrantyDetails !== undefined) updatePayload.warranty_details = body.warrantyDetails;
    if (body.status !== undefined) updatePayload.status = body.status;

    const { data: updated, error } = await supabase
      .from("quotations")
      .update(updatePayload)
      .eq("id", id)
      .eq("org_id", orgId)
      .select()
      .single();

    if (error || !updated) {
      return new Response("Not Found", { status: 404 });
    }

    return Response.json({
      ...updated,
      projectId: updated.project_id,
      leadId: updated.lead_id,
      lineItems: updated.line_items || [],
      finalPrice: Number(updated.final_price ?? updated.total_amount ?? updated.total ?? 0),
      total: Number(updated.total ?? updated.total_amount ?? 0),
      discount: Number(updated.discount ?? 0),
      validUntil: updated.valid_until,
      materialDetails: updated.material_details,
      warrantyDetails: updated.warranty_details,
      totalAmount: Number(updated.total_amount ?? updated.final_price ?? 0),
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("PUT Quotation error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { error } = await supabase.from("quotations").delete().eq("id", id).eq("org_id", orgId);

    if (error) {
      console.error("DELETE Quotation error:", error);
      return new Response("Failed to delete", { status: 500 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("DELETE Quotation error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
