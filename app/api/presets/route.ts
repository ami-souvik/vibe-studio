import { supabase } from "@/lib/db/supabase";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import { PRODUCT_CATALOG } from "@/lib/catalog";

export async function GET() {
  try {
    const { session } = await getSessionWithOrg();
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { data, error } = await supabase
      .from("presets")
      .select("*")
      .eq("id", "LATEST")
      .maybeSingle();

    if (error || !data) {
      return Response.json(PRODUCT_CATALOG);
    }

    return Response.json(data.data || PRODUCT_CATALOG);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Presets error:", error);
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

    const { error } = await supabase.from("presets").upsert({
      id: "LATEST",
      org_id: orgId,
      data,
      updated_by: userEmail,
      updated_at: now,
    });

    if (error) {
      console.error("POST Presets Supabase error:", error);
      return new Response("Failed to save presets", { status: 500 });
    }

    return Response.json({ success: true, data });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Presets error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
