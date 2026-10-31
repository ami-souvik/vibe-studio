import { supabase } from "@/lib/db/supabase";
import { projectSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function GET() {
  try {
    const { orgId } = await getSessionWithOrg();

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("org_id", orgId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("GET Projects Supabase error:", error);
      return new Response("Failed to fetch projects", { status: 500 });
    }

    const projects = (data || []).map((item) => ({
      ...item,
      leadId: item.lead_id,
      siteVisitId: item.site_visit_id,
      clientName: item.client_name,
      supervisorId: item.supervisor_id,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));

    return Response.json(projects);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Projects error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
    const userId = session.user.id;

    const body = await req.json();
    const result = projectSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const supervisor = data.supervisorId === "current-user" ? userId : data.supervisorId || userId;

    let clientName = body.clientName || data.name;
    const budget = Number(body.budget) || 0;

    // If converted from a lead, resolve lead's client name
    if (data.leadId) {
      const { data: lead } = await supabase
        .from("leads")
        .select("name")
        .eq("id", data.leadId)
        .maybeSingle();
      if (lead?.name) clientName = lead.name;
    }

    const newProject = {
      id,
      org_id: orgId,
      name: data.name,
      lead_id: data.leadId || null,
      site_visit_id: data.siteVisitId || null,
      client_name: clientName,
      budget: budget,
      status: data.status,
      supervisor_id: supervisor,
      created_at: now,
      updated_at: now,
    };

    const { error: projErr } = await supabase.from("projects").insert(newProject);
    if (projErr) {
      console.error("Supabase insert project error:", projErr);
      return new Response("Failed to create project", { status: 500 });
    }

    // 1. If leadId was provided, update lead to converted and link projectId
    if (data.leadId) {
      await supabase
        .from("leads")
        .update({
          status: "converted",
          project_id: id,
          updated_at: now,
        })
        .eq("id", data.leadId)
        .eq("org_id", orgId);
    }

    // 2. If siteVisitId was provided, link projectId
    if (data.siteVisitId) {
      await supabase
        .from("site_visits")
        .update({
          project_id: id,
          updated_at: now,
        })
        .eq("id", data.siteVisitId)
        .eq("org_id", orgId);
    }

    // 3. Create initial Project Kickoff task
    const taskId = crypto.randomUUID();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dueDate = tomorrow.toISOString().split("T")[0];

    await supabase.from("tasks").insert({
      id: taskId,
      org_id: orgId,
      entity_type: "project",
      entity_id: id,
      title: "Project Kickoff",
      due_date: dueDate,
      status: "open",
      assigned_to: supervisor,
      created_at: now,
      updated_at: now,
    });

    return Response.json({
      ...newProject,
      leadId: newProject.lead_id,
      siteVisitId: newProject.site_visit_id,
      clientName: newProject.client_name,
      supervisorId: newProject.supervisor_id,
      createdAt: newProject.created_at,
      updatedAt: newProject.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Project error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
