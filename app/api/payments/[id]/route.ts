import { supabase } from "@/lib/db/supabase";
import { getSessionWithOrg } from "@/lib/auth/tenant";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { data, error } = await supabase
      .from("payments")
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
      invoiceUrl: data.invoice_url,
      recordedAt: data.recorded_at,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Payment by ID error:", error);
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
    if (body.milestone !== undefined) updatePayload.milestone = body.milestone;
    if (body.amount !== undefined) updatePayload.amount = body.amount;
    if (body.status !== undefined) updatePayload.status = body.status;
    if (body.invoiceUrl !== undefined) updatePayload.invoice_url = body.invoiceUrl;
    if (body.recordedAt !== undefined) updatePayload.recorded_at = body.recordedAt;

    const { data: updated, error } = await supabase
      .from("payments")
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
      invoiceUrl: updated.invoice_url,
      recordedAt: updated.recorded_at,
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("PUT Payment error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { error } = await supabase.from("payments").delete().eq("id", id).eq("org_id", orgId);

    if (error) {
      console.error("DELETE Payment error:", error);
      return new Response("Failed to delete payment", { status: 500 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("DELETE Payment error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
