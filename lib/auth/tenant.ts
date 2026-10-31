import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";

/**
 * Derives the stable tenant org ID from the session.
 *
 * Preference order:
 *  1. org_id  — explicit stable identifier
 *  2. org_name — human-readable name, slugified for use as a key
 *  3. Fallback to process.env.DEFAULT_ORG_ID or "default_org"
 *
 * Throws a 403 Response if no organization context exists.
 */
export function deriveOrgId(session: {
  user: {
    org_id?: string | null;
    org_name?: string | null;
  };
}): string {
  const raw =
    session.user.org_id || session.user.org_name || process.env.DEFAULT_ORG_ID || "default_org";

  if (!raw) {
    throw new Response(JSON.stringify({ error: "No organization context in session" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]/g, "_");
}

/**
 * Convenience wrapper: gets the server session AND derives orgId in one call.
 * Returns { session, orgId } or throws a Response (401 / 403).
 */
export async function getSessionWithOrg() {
  const reqHeaders = await headers();
  const session = await auth.api.getSession({
    headers: reqHeaders,
  });

  if (!session || !session.user) {
    throw new Response("Unauthorized", { status: 401 });
  }

  const orgId = deriveOrgId(session);
  return { session, orgId };
}

/**
 * Legacy helper maintained for backward compatibility.
 */
export function orgGsi1pk(orgId: string, entityType: string): string {
  return `ORG#${orgId}#${entityType}`;
}
