import { supabase } from "@/lib/db/supabase";
import { siteVisitSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const body = await req.json();
    const result = siteVisitSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newVisit = {
      id,
      org_id: orgId,
      lead_id: data.leadId,
      project_id: data.projectId || null,
      property_info: data.propertyInfo,
      measurements: data.measurements || [],
      media: data.media || [],
      preferences: data.preferences,
      timeline: data.timeline,
      notes: data.notes || null,
      status: "draft",
      created_at: now,
      updated_at: now,
    };

    const { error } = await supabase.from("site_visits").insert(newVisit);
    if (error) {
      console.error("POST Site Visit Supabase error:", error);
      return new Response("Failed to create site visit", { status: 500 });
    }

    return Response.json({
      ...newVisit,
      leadId: newVisit.lead_id,
      projectId: newVisit.project_id,
      propertyInfo: newVisit.property_info,
      createdAt: newVisit.created_at,
      updatedAt: newVisit.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Site Visit error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");
    const leadId = searchParams.get("leadId");

    let query = supabase
      .from("site_visits")
      .select("*")
      .eq("org_id", orgId)
      .order("created_at", { ascending: false });

    if (projectId) query = query.eq("project_id", projectId);
    if (leadId) query = query.eq("lead_id", leadId);

    const { data, error } = await query;
    if (error) {
      console.error("GET Site Visit Supabase error:", error);
      return new Response("Failed to fetch site visits", { status: 500 });
    }

    const items = (data || []).map((item) => ({
      ...item,
      leadId: item.lead_id,
      projectId: item.project_id,
      propertyInfo: item.property_info,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));

    return Response.json(items);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Site Visit error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
