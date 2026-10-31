/**
 * Server Component — fetches initial leads from Supabase on the server,
 * eliminates the loading spinner on first paint. Filtering/search still
 * runs client-side via /api/leads in the LeadsClient component.
 */
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { supabase } from "@/lib/db/supabase";
import { deriveOrgId } from "@/lib/auth/tenant";
import { LeadsClient } from "@/components/leads/leads-client";
import { Lead } from "@/types";

export default async function LeadsPage() {
  let initialLeads: Lead[] = [];

  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (session?.user) {
      const orgId = deriveOrgId(session);
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .eq("org_id", orgId)
        .order("created_at", { ascending: false });

      if (data && !error) {
        initialLeads = data.map((item) => ({
          ...item,
          budgetRange: item.budget_range,
          propertyType: item.property_type,
          projectId: item.project_id,
          createdAt: item.created_at,
          updatedAt: item.updated_at,
        })) as Lead[];
      }
    }
  } catch {
    // Fall through to empty initial state — client will re-fetch
  }

  return <LeadsClient initialLeads={initialLeads} />;
}
