import { supabase } from "@/lib/db/supabase";
import { taskUpdateSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;
    const body = await req.json();

    const result = taskUpdateSchema.safeParse(body);
    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const { status, title, dueDate, subtasks, documents, entityId, entityType } = result.data;
    const now = new Date().toISOString();

    const updatePayload: Record<string, unknown> = { updated_at: now };
    if (status !== undefined) updatePayload.status = status;
    if (title !== undefined) updatePayload.title = title;
    if (dueDate !== undefined) updatePayload.due_date = dueDate;
    if (subtasks !== undefined) updatePayload.subtasks = subtasks;
    if (documents !== undefined) updatePayload.documents = documents;
    if (entityId !== undefined) updatePayload.entity_id = entityId;
    if (entityType !== undefined) updatePayload.entity_type = entityType;

    const { data: updated, error } = await supabase
      .from("tasks")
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
      entityType: updated.entity_type,
      entityId: updated.entity_id,
      dueDate: updated.due_date,
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("PUT Task error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export const PATCH = PUT;

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { error } = await supabase.from("tasks").delete().eq("id", id).eq("org_id", orgId);

    if (error) {
      console.error("DELETE Task error:", error);
      return new Response("Failed to delete", { status: 500 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("DELETE Task error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
