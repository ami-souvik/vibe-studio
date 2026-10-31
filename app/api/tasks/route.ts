import { supabase } from "@/lib/db/supabase";
import { taskSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
    const userId = session.user.id;

    const body = await req.json();
    const result = taskSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const assignee = data.assigned_to === "current-user" ? userId : data.assigned_to;

    const newTask = {
      id,
      org_id: orgId,
      entity_type: data.entityType,
      entity_id: data.entityId,
      title: data.title,
      description: data.notes || null,
      status: data.status || "open",
      due_date: data.dueDate,
      assigned_to: assignee,
      subtasks: data.subtasks || [],
      documents: data.documents || [],
      created_at: now,
      updated_at: now,
    };

    const { error } = await supabase.from("tasks").insert(newTask);
    if (error) {
      console.error("POST Task Supabase error:", error);
      return new Response("Failed to create task", { status: 500 });
    }

    return Response.json({
      ...newTask,
      entityType: newTask.entity_type,
      entityId: newTask.entity_id,
      dueDate: newTask.due_date,
      createdAt: newTask.created_at,
      updatedAt: newTask.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Task error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const { searchParams } = new URL(req.url);
    const entityId = searchParams.get("entityId");
    const entityType = searchParams.get("entityType");
    const assignedTo = searchParams.get("assignedTo");
    const status = searchParams.get("status");

    let query = supabase
      .from("tasks")
      .select("*")
      .eq("org_id", orgId)
      .order("due_date", { ascending: true });

    if (assignedTo) query = query.eq("assigned_to", assignedTo);
    if (entityId) query = query.eq("entity_id", entityId);
    if (entityType) query = query.eq("entity_type", entityType);
    if (status) query = query.eq("status", status);

    const { data, error } = await query;
    if (error) {
      console.error("GET Tasks Supabase error:", error);
      return new Response("Failed to fetch tasks", { status: 500 });
    }

    const items = (data || []).map((item) => ({
      ...item,
      entityType: item.entity_type,
      entityId: item.entity_id,
      dueDate: item.due_date,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));

    return Response.json(items);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Tasks error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
