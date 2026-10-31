/**
 * Server Component — pre-fetches projects from Supabase,
 * eliminating the loading state on initial render. The ProjectsClient component
 * handles all interactivity (search, dialogs, delete).
 */
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { supabase } from "@/lib/db/supabase";
import { deriveOrgId } from "@/lib/auth/tenant";
import { ProjectsClient } from "@/components/projects/projects-client";
import { Project } from "@/types";

export default async function ProjectsPage() {
  let initialProjects: Project[] = [];

  try {
    const reqHeaders = await headers();
    const session = await auth.api.getSession({ headers: reqHeaders });
    if (session?.user) {
      const orgId = deriveOrgId(session);

      const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("org_id", orgId)
        .order("created_at", { ascending: false });

      if (data && !error) {
        initialProjects = data.map((item) => ({
          ...item,
          leadId: item.lead_id,
          siteVisitId: item.site_visit_id,
          clientName: item.client_name,
          supervisorId: item.supervisor_id,
          createdAt: item.created_at,
          updatedAt: item.updated_at,
        })) as Project[];
      }
    }
  } catch {
    // Fall through — client will render empty state
  }

  return <ProjectsClient initialProjects={initialProjects} />;
}
