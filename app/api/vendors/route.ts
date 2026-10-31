import { supabase } from "@/lib/db/supabase";
import { vendorSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    let query = supabase
      .from("vendors")
      .select("*")
      .eq("org_id", orgId)
      .order("name", { ascending: true });

    if (category) query = query.eq("category", category);

    if (search) {
      query = query.or(`name.ilike.%${search}%,contact_person.ilike.%${search}%`);
    }

    const { data, error } = await query;
    if (error) {
      console.error("GET Vendors Supabase error:", error);
      return new Response("Failed to fetch vendors", { status: 500 });
    }

    const vendors = (data || []).map((item) => ({
      ...item,
      contactPerson: item.contact_person,
      gstNumber: item.gst,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));

    return Response.json(vendors);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Vendors error:", error);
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
    const result = vendorSchema.safeParse(body);
    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newVendor = {
      id,
      org_id: orgId,
      name: data.name,
      contact_person: data.contactPerson || null,
      phone: data.phone,
      email: data.email || null,
      category: data.category,
      address: data.address || null,
      gst: data.gstNumber || null,
      notes: data.notes || null,
      created_at: now,
      updated_at: now,
    };

    const { error } = await supabase.from("vendors").insert(newVendor);
    if (error) {
      console.error("POST Vendor Supabase error:", error);
      return new Response("Failed to create vendor", { status: 500 });
    }

    return Response.json({
      ...newVendor,
      contactPerson: newVendor.contact_person,
      gstNumber: newVendor.gst,
      createdAt: newVendor.created_at,
      updatedAt: newVendor.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Vendor error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
