import { supabase } from "@/lib/db/supabase";
import { siteVisitSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { data, error } = await supabase
      .from("site_visits")
      .select("*")
      .eq("id", id)
      .eq("org_id", orgId)
      .single();

    if (error || !data) {
      return new Response("Not Found", { status: 404 });
    }

    return Response.json({
      ...data,
      leadId: data.lead_id,
      projectId: data.project_id,
      propertyInfo: data.property_info,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Site Visit Detail error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;
    const body = await req.json();

    const result = siteVisitSchema.partial().safeParse(body);
    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const now = new Date().toISOString();

    const updatePayload: Record<string, unknown> = { updated_at: now };
    if (data.leadId !== undefined) updatePayload.lead_id = data.leadId;
    if (data.projectId !== undefined) updatePayload.project_id = data.projectId;
    if (data.propertyInfo !== undefined) updatePayload.property_info = data.propertyInfo;
    if (data.measurements !== undefined) updatePayload.measurements = data.measurements;
    if (data.media !== undefined) updatePayload.media = data.media;
    if (data.preferences !== undefined) updatePayload.preferences = data.preferences;
    if (data.timeline !== undefined) updatePayload.timeline = data.timeline;
    if (data.notes !== undefined) updatePayload.notes = data.notes;
    if (body.status !== undefined) updatePayload.status = body.status;

    const { data: updated, error } = await supabase
      .from("site_visits")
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
      leadId: updated.lead_id,
      projectId: updated.project_id,
      propertyInfo: updated.property_info,
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("PUT Site Visit error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { error } = await supabase.from("site_visits").delete().eq("id", id).eq("org_id", orgId);

    if (error) {
      console.error("DELETE Site Visit error:", error);
      return new Response("Failed to delete", { status: 500 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("DELETE Site Visit error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
