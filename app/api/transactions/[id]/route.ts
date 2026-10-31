import { supabase } from "@/lib/db/supabase";
import { getSessionWithOrg } from "@/lib/auth/tenant";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const { error } = await supabase.from("transactions").delete().eq("id", id).eq("org_id", orgId);

    if (error) {
      console.error("DELETE Transaction error:", error);
      return new Response("Failed to delete", { status: 500 });
    }

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("DELETE Transaction error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
