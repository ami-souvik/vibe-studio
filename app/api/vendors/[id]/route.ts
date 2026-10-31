import { supabase } from "@/lib/db/supabase";
import { vendorSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { data, error } = await supabase
      .from("vendors")
      .select("*")
      .eq("id", id)
      .eq("org_id", orgId)
      .single();

    if (error || !data) {
      return new Response("Not Found", { status: 404 });
    }

    return Response.json({
      ...data,
      contactPerson: data.contact_person,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Vendor error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, orgId } = await getSessionWithOrg();

    if (session.user.role?.toLowerCase() !== "admin") {
      return new Response("Forbidden: admin role required", { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();

    const result = vendorSchema.partial().safeParse(body);
    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const now = new Date().toISOString();

    const updatePayload: Record<string, unknown> = { updated_at: now };
    if (data.name !== undefined) updatePayload.name = data.name;
    if (data.contactPerson !== undefined) updatePayload.contact_person = data.contactPerson;
    if (data.phone !== undefined) updatePayload.phone = data.phone;
    if (data.email !== undefined) updatePayload.email = data.email;
    if (data.category !== undefined) updatePayload.category = data.category;
    if (data.address !== undefined) updatePayload.address = data.address;
    if (data.gstNumber !== undefined) updatePayload.gst = data.gstNumber;
    if (data.notes !== undefined) updatePayload.notes = data.notes;

    const { data: updated, error } = await supabase
      .from("vendors")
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
      contactPerson: updated.contact_person,
      gstNumber: updated.gst,
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("PUT Vendor error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { session, orgId } = await getSessionWithOrg();

    if (session.user.role?.toLowerCase() !== "admin") {
      return new Response("Forbidden: admin role required", { status: 403 });
    }

    const { id } = await params;

    const { error } = await supabase.from("vendors").delete().eq("id", id).eq("org_id", orgId);

    if (error) {
      console.error("DELETE Vendor error:", error);
      return new Response("Failed to delete", { status: 500 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("DELETE Vendor error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
