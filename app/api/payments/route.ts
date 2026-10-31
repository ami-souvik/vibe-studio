import { supabase } from "@/lib/db/supabase";
import { paymentSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const body = await req.json();
    const result = paymentSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newPayment = {
      id,
      org_id: orgId,
      project_id: data.projectId,
      milestone: data.milestone,
      amount: data.amount,
      status: data.status || "pending",
      invoice_url: data.invoiceUrl || null,
      recorded_at: data.recordedAt || now,
      created_at: now,
      updated_at: now,
    };

    const { error } = await supabase.from("payments").insert(newPayment);
    if (error) {
      console.error("POST Payment Supabase error:", error);
      return new Response("Failed to record payment", { status: 500 });
    }

    return Response.json({
      ...newPayment,
      projectId: newPayment.project_id,
      invoiceUrl: newPayment.invoice_url,
      recordedAt: newPayment.recorded_at,
      createdAt: newPayment.created_at,
      updatedAt: newPayment.updated_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Payment error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");

    let query = supabase
      .from("payments")
      .select("*")
      .eq("org_id", orgId)
      .order("recorded_at", { ascending: false });

    if (projectId) query = query.eq("project_id", projectId);

    const { data, error } = await query;
    if (error) {
      console.error("GET Payments Supabase error:", error);
      return new Response("Failed to fetch payments", { status: 500 });
    }

    const items = (data || []).map((item) => ({
      ...item,
      projectId: item.project_id,
      invoiceUrl: item.invoice_url,
      recordedAt: item.recorded_at,
      createdAt: item.created_at,
      updatedAt: item.updated_at,
    }));

    return Response.json(items);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Payments error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
