import { supabase } from "@/lib/db/supabase";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

// List sessions for the current user
export async function GET() {
  try {
    const { session, orgId } = await getSessionWithOrg();
    const userId = session.user.id || session.user.email;

    const { data, error } = await supabase
      .from("chat_sessions")
      .select("*")
      .eq("user_id", userId)
      .eq("org_id", orgId)
      .order("last_message_at", { ascending: false });

    if (error) {
      console.error("Sessions GET error:", error);
      return Response.json([]);
    }

    return Response.json(
      (data || []).map((item) => ({
        id: item.id,
        title: item.title,
        createdAt: item.created_at,
        lastMessageAt: item.last_message_at,
      }))
    );
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("Sessions GET error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

// Create a new session
export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
    const userId = session.user.id || session.user.email;
    const { title } = await req.json().catch(() => ({ title: "New Chat" }));

    const sessionId = crypto.randomUUID();
    const now = new Date().toISOString();

    const item = {
      id: sessionId,
      org_id: orgId,
      user_id: userId,
      title: title || "New Chat",
      created_at: now,
      updated_at: now,
      last_message_at: now,
    };

    const { error } = await supabase.from("chat_sessions").insert(item);
    if (error) {
      console.error("Sessions POST error:", error);
      return new Response("Failed to create chat session", { status: 500 });
    }

    return Response.json({ id: sessionId, title: item.title, createdAt: now });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("Sessions POST error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

// Delete a session (and cascade delete messages)
export async function DELETE(req: Request) {
  try {
    const { session } = await getSessionWithOrg();
    const userId = session.user.id || session.user.email;

    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("id");
    if (!sessionId) return new Response("Missing id", { status: 400 });

    const { error } = await supabase
      .from("chat_sessions")
      .delete()
      .eq("id", sessionId)
      .eq("user_id", userId);

    if (error) {
      console.error("Sessions DELETE error:", error);
      return new Response("Failed to delete session", { status: 500 });
    }

    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("Sessions DELETE error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
