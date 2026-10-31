import { supabase } from "@/lib/db/supabase";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import { toolDefinitions } from "@/lib/agent/tool-schemas";

const ALL_TOOL_NAMES = toolDefinitions.map((t) => t.name);

export async function GET() {
  try {
    const { session } = await getSessionWithOrg();
    const userId = session.user.id || session.user.email;

    const { data } = await supabase
      .from("tool_prefs")
      .select("enabled_tools")
      .eq("user_id", userId)
      .maybeSingle();

    const enabledTools: string[] = data?.enabled_tools ?? ALL_TOOL_NAMES;
    return Response.json({ enabledTools });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("Tool prefs GET error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
    const userId = session.user.id || session.user.email;

    const { enabledTools } = await req.json();

    if (!Array.isArray(enabledTools)) {
      return new Response("enabledTools must be an array", { status: 400 });
    }

    const validated = enabledTools.filter((t) => ALL_TOOL_NAMES.includes(t));
    const now = new Date().toISOString();

    const { error } = await supabase.from("tool_prefs").upsert({
      id: userId,
      user_id: userId,
      org_id: orgId,
      enabled_tools: validated,
      updated_at: now,
    });

    if (error) {
      console.error("Tool prefs PUT error:", error);
      return new Response("Failed to save tool preferences", { status: 500 });
    }

    return Response.json({ enabledTools: validated });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("Tool prefs PUT error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
