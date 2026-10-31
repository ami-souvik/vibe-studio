import { supabase } from "@/lib/db/supabase";
import { leadSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .eq("id", id)
      .eq("org_id", orgId)
      .single();

    if (error || !data) {
      return new Response("Not Found", { status: 404 });
    }

    return Response.json({
      ...data,
      propertyType: data.property_type,
      projectId: data.project_id,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Lead error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;
    const body = await req.json();

    const result = leadSchema.partial().safeParse(body);
    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const now = new Date().toISOString();

    const updatePayload: Record<string, unknown> = { updated_at: now };
    if (data.name !== undefined) updatePayload.name = data.name;
    if (data.phone !== undefined) updatePayload.phone = data.phone;
    if (data.email !== undefined) updatePayload.email = data.email;
    if (data.source !== undefined) updatePayload.source = data.source;
    if (data.status !== undefined) updatePayload.status = data.status;
    if (data.lead_score !== undefined) updatePayload.lead_score = data.lead_score;
    if (data.property_type !== undefined) updatePayload.property_type = data.property_type;
    if (data.location !== undefined) updatePayload.location = data.location;
    if (data.notes !== undefined) updatePayload.notes = data.notes;
    if (data.last_contacted_at !== undefined)
      updatePayload.last_contacted_at = data.last_contacted_at;
    if (data.next_follow_up !== undefined) updatePayload.next_follow_up = data.next_follow_up;
    if (data.rejected_reason !== undefined) updatePayload.rejected_reason = data.rejected_reason;

    const { data: updated, error } = await supabase
      .from("leads")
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
      propertyType: updated.property_type,
      projectId: updated.project_id,
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("PUT Lead error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { error } = await supabase.from("leads").delete().eq("id", id).eq("org_id", orgId);

    if (error) {
      console.error("DELETE Lead error:", error);
      return new Response("Failed to delete", { status: 500 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("DELETE Lead error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
