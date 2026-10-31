import { supabase } from "@/lib/db/supabase";
import { inventorySchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { data, error } = await supabase
      .from("inventory")
      .select("*")
      .eq("id", id)
      .eq("org_id", orgId)
      .single();

    if (error || !data) {
      return new Response("Not Found", { status: 404 });
    }

    return Response.json({
      ...data,
      stockLevel: data.stock_level,
      unitPrice: data.unit_price,
      reorderLevel: data.reorder_level,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Inventory item error:", error);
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

    const result = inventorySchema.partial().safeParse(body);
    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const now = new Date().toISOString();

    const updatePayload: Record<string, unknown> = { updated_at: now };
    if (data.name !== undefined) updatePayload.name = data.name;
    if (data.category !== undefined) updatePayload.category = data.category;
    if (data.unit !== undefined) updatePayload.unit = data.unit;
    if (data.stockLevel !== undefined) updatePayload.stock_level = data.stockLevel;
    if (data.unitPrice !== undefined) updatePayload.unit_price = data.unitPrice;
    if (data.minStockLevel !== undefined) updatePayload.reorder_level = data.minStockLevel;

    const { data: updated, error } = await supabase
      .from("inventory")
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
      stockLevel: updated.stock_level,
      unitPrice: updated.unit_price,
      reorderLevel: updated.reorder_level,
      createdAt: updated.created_at,
      updatedAt: updated.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("PUT Inventory error:", error);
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

    const { error } = await supabase.from("inventory").delete().eq("id", id).eq("org_id", orgId);

    if (error) {
      console.error("DELETE Inventory error:", error);
      return new Response("Failed to delete item", { status: 500 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("DELETE Inventory error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
