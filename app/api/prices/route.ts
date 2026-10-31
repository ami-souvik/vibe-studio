import { supabase } from "@/lib/db/supabase";
import { INITIAL_PRICE_LIST } from "@/lib/prices";
import { getSessionWithOrg } from "@/lib/auth/tenant";

export async function GET(req: Request) {
  try {
    const { session } = await getSessionWithOrg();
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("mode"); // "latest" or "history"

    if (mode === "history") {
      const { data, error } = await supabase
        .from("prices")
        .select("*")
        .neq("id", "LATEST")
        .order("created_at", { ascending: false })
        .limit(10);

      if (error) {
        console.error("GET Price History error:", error);
        return Response.json([]);
      }
      return Response.json(data || []);
    }

    const { data, error } = await supabase
      .from("prices")
      .select("*")
      .eq("id", "LATEST")
      .maybeSingle();

    if (error || !data) {
      return Response.json(INITIAL_PRICE_LIST);
    }

    return Response.json(data.data || INITIAL_PRICE_LIST);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Prices error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
    if (!session) return new Response("Unauthorized", { status: 401 });

    const data = await req.json();
    const now = new Date().toISOString();
    const userEmail = session.user?.email || session.user?.name || "unknown";

    // 1. Get current LATEST to archive it
    const { data: current } = await supabase
      .from("prices")
      .select("*")
      .eq("id", "LATEST")
      .maybeSingle();

    if (current?.data) {
      const timestamp = new Date(current.updated_at || now).getTime();
      await supabase.from("prices").insert({
        id: `VERSION#${timestamp}`,
        org_id: orgId,
        data: current.data,
        version: (current.version || 1) + 1,
        updated_by: current.updated_by,
        created_at: now,
        updated_at: now,
      });
    }

    // 2. Upsert LATEST
    const { error: upsertErr } = await supabase.from("prices").upsert({
      id: "LATEST",
      org_id: orgId,
      data,
      version: current ? (current.version || 1) + 1 : 1,
      updated_by: userEmail,
      updated_at: now,
    });

    if (upsertErr) {
      console.error("POST Prices Supabase error:", upsertErr);
      return new Response("Failed to save price list", { status: 500 });
    }

    return Response.json({ success: true, count: data.length });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Prices error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
