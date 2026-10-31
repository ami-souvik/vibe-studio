import { supabase } from "@/lib/db/supabase";
import { leadSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status");
    const sourceFilter = searchParams.get("source");
    const searchQuery = searchParams.get("search");

    let query = supabase
      .from("leads")
      .select("*")
      .eq("org_id", orgId)
      .order("created_at", { ascending: false });

    if (statusFilter) query = query.eq("status", statusFilter);
    if (sourceFilter) query = query.eq("source", sourceFilter);

    if (searchQuery) {
      query = query.or(`name.ilike.%${searchQuery}%,phone.ilike.%${searchQuery}%`);
    }

    const { data, error } = await query;
    if (error) {
      console.error("GET Leads Supabase error:", error);
      return new Response("Failed to fetch leads", { status: 500 });
    }

    // Map database snake_case to frontend Lead model
    const leads = (data || []).map((item) => ({
      ...item,
      property_type: item.property_type,
      propertyType: item.property_type,
      projectId: item.project_id,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));

    return Response.json(leads);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Leads error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
    const userId = session.user.id;

    const body = await req.json();
    const result = leadSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    // Auto-create follow-up task due tomorrow
    const taskId = crypto.randomUUID();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dueDate = tomorrow.toISOString().split("T")[0];

    const leadRecord = {
      id,
      org_id: orgId,
      name: data.name,
      phone: data.phone,
      email: data.email || null,
      source: data.source,
      status: data.status,
      lead_score: data.lead_score || 0,
      property_type: data.property_type || null,
      location: data.location || null,
      notes: data.notes || null,
      last_contacted_at: data.last_contacted_at || null,
      next_follow_up: data.next_follow_up || null,
      rejected_reason: data.rejected_reason || null,
      created_at: now,
      updated_at: now,
    };

    const taskRecord = {
      id: taskId,
      org_id: orgId,
      entity_type: "lead",
      entity_id: id,
      title: "Initial contact",
      due_date: dueDate,
      status: "open",
      assigned_to: userId,
      created_at: now,
      updated_at: now,
    };

    const { error: leadErr } = await supabase.from("leads").insert(leadRecord);
    if (leadErr) {
      console.error("Supabase insert lead error:", leadErr);
      return new Response("Failed to save lead", { status: 500 });
    }

    await supabase.from("tasks").insert(taskRecord);

    return Response.json({
      ...leadRecord,
      propertyType: leadRecord.property_type,
      createdAt: leadRecord.created_at,
      updatedAt: leadRecord.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Lead error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
