import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

/**
 * Derives the stable tenant org ID from the session.
 *
 * Preference order:
 *  1. custom:org_id  — explicit stable identifier set in Cognito
 *  2. custom:org_name — human-readable name, slugified for use as a key
 *
 * Throws a 403 Response if the session carries no org context — this keeps
 * every API route's error handling in one place.
 */
export function deriveOrgId(session: { user: { org_id?: string; org_name?: string } }): string {
  const raw = session.user.org_id || session.user.org_name;
  if (!raw) {
    throw new Response(JSON.stringify({ error: "No organization context in session" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }
  // Normalize to a safe key: lowercase, replace spaces/special chars with underscore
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
  const session = await getServerSession(authOptions);
  if (!session) {
    throw new Response("Unauthorized", { status: 401 });
  }
  const orgId = deriveOrgId(session);
  return { session, orgId };
}

/**
 * Returns the GSI1PK prefix for a given entity type scoped to the org.
 * e.g. orgGsi1pk("acme", "LEAD") → "ORG#acme#LEAD"
 */
export function orgGsi1pk(orgId: string, entityType: string): string {
  return `ORG#${orgId}#${entityType}`;
}
