import { supabase } from "@/lib/db/supabase";
import { callLogSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const { searchParams } = new URL(req.url);
    const leadId = searchParams.get("leadId");

    if (!leadId) {
      return Response.json({ error: "leadId is required" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("call_logs")
      .select("*")
      .eq("lead_id", leadId)
      .eq("org_id", orgId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("GET Call Logs Supabase error:", error);
      return new Response("Failed to fetch call logs", { status: 500 });
    }

    const items = (data || []).map((item) => ({
      ...item,
      leadId: item.lead_id,
      createdAt: item.created_at,
    }));

    return Response.json(items);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Call Logs error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const body = await req.json();
    const result = callLogSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const now = new Date().toISOString();
    const id = crypto.randomUUID();

    const callLogItem = {
      id,
      org_id: orgId,
      lead_id: data.leadId,
      summary: data.summary,
      next_step: data.next_step,
      follow_up_date: data.follow_up_date || null,
      date: now,
      created_at: now,
    };

    const { error: insertErr } = await supabase.from("call_logs").insert(callLogItem);
    if (insertErr) {
      console.error("POST Call Log Supabase error:", insertErr);
      return new Response("Failed to record call log", { status: 500 });
    }

    // Update lead's last_contacted_at
    await supabase
      .from("leads")
      .update({
        last_contacted_at: now,
        updated_at: now,
      })
      .eq("id", data.leadId)
      .eq("org_id", orgId);

    return Response.json({
      ...callLogItem,
      leadId: callLogItem.lead_id,
      createdAt: callLogItem.created_at,
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Call Log error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
