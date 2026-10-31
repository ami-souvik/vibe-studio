import { supabase } from "@/lib/db/supabase";
import { inventorySchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    let query = supabase
      .from("inventory")
      .select("*")
      .eq("org_id", orgId)
      .order("name", { ascending: true });

    if (category) query = query.eq("category", category);

    if (search) {
      query = query.ilike("name", `%${search}%`);
    }

    const { data, error } = await query;
    if (error) {
      console.error("GET Inventory Supabase error:", error);
      return new Response("Failed to fetch inventory", { status: 500 });
    }

    const items = (data || []).map((item) => ({
      ...item,
      stockLevel: item.stock_level,
      unitPrice: item.unit_price,
      reorderLevel: item.reorder_level,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));

    return Response.json(items);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Inventory error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();

    if (session.user.role?.toLowerCase() !== "admin") {
      return new Response("Forbidden: admin role required", { status: 403 });
    }

    const body = await req.json();
    const result = inventorySchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const inventoryItem = {
      id,
      org_id: orgId,
      name: data.name,
      category: data.category,
      unit: data.unit,
      stock_level: data.stockLevel,
      unit_price: data.unitPrice,
      reorder_level: data.minStockLevel || 0,
      created_at: now,
      updated_at: now,
    };

    const { error } = await supabase.from("inventory").insert(inventoryItem);
    if (error) {
      console.error("POST Inventory Supabase error:", error);
      return new Response("Failed to save inventory item", { status: 500 });
    }

    return Response.json({
      ...inventoryItem,
      stockLevel: inventoryItem.stock_level,
      unitPrice: inventoryItem.unit_price,
      reorderLevel: inventoryItem.reorder_level,
      createdAt: inventoryItem.created_at,
      updatedAt: inventoryItem.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Inventory error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
