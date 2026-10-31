import { supabase } from "@/lib/db/supabase";
import { projectSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { data, error } = await supabase
      .from("projects")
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
      siteVisitId: data.site_visit_id,
      clientName: data.client_name,
      supervisorId: data.supervisor_id,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Project error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;
    const body = await req.json();

    const result = projectSchema.partial().safeParse(body);
    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const now = new Date().toISOString();

    const updatePayload: Record<string, unknown> = { updated_at: now };
    if (data.name !== undefined) updatePayload.name = data.name;
    if (data.leadId !== undefined) updatePayload.lead_id = data.leadId;
    if (data.siteVisitId !== undefined) updatePayload.site_visit_id = data.siteVisitId;
    if (data.status !== undefined) updatePayload.status = data.status;
    if (data.supervisorId !== undefined) updatePayload.supervisor_id = data.supervisorId;
    if (body.clientName !== undefined) updatePayload.client_name = body.clientName;
    if (body.budget !== undefined) updatePayload.budget = Number(body.budget);

    const { data: updated, error } = await supabase
      .from("projects")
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
      siteVisitId: updated.site_visit_id,
      clientName: updated.client_name,
      supervisorId: updated.supervisor_id,
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("PUT Project error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { error } = await supabase.from("projects").delete().eq("id", id).eq("org_id", orgId);

    if (error) {
      console.error("DELETE Project error:", error);
      return new Response("Failed to delete project", { status: 500 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("DELETE Project error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
