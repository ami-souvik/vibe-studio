import { supabase } from "@/lib/db/supabase";
import { getSessionWithOrg } from "@/lib/auth/tenant";

/**
 * Returns aggregated dashboard stats for the current org:
 * - leads: total count, by status breakdown
 * - projects: total, active (not completed/dropped)
 * - quotations: total, pending (draft/sent)
 * - payments: total paid this month (sum of paid payments)
 */
export async function GET() {
  try {
    const { orgId } = await getSessionWithOrg();

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    // Run all queries in parallel via Supabase
    const [leadsRes, projectsRes, quotationsRes, paymentsRes] = await Promise.all([
      supabase.from("leads").select("id, status").eq("org_id", orgId),
      supabase.from("projects").select("id, status").eq("org_id", orgId),
      supabase.from("quotations").select("id, status").eq("org_id", orgId),
      supabase
        .from("payments")
        .select("id, amount, status, recorded_at")
        .eq("org_id", orgId)
        .ilike("status", "paid")
        .gte("recorded_at", monthStart),
    ]);

    const leads = leadsRes.data || [];
    const projects = projectsRes.data || [];
    const quotations = quotationsRes.data || [];
    const paidPayments = paymentsRes.data || [];

    // Aggregate leads by status
    const leadsByStatus = leads.reduce(
      (acc, l) => {
        const s = (l.status || "unknown").toLowerCase();
        acc[s] = (acc[s] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const activeStatuses = new Set([
      "planning",
      "in_progress",
      "lead",
      "quotation",
      "confirmed",
      "execution",
    ]);
    const activeProjects = projects.filter((p) =>
      activeStatuses.has((p.status || "").toLowerCase())
    ).length;

    const pendingQuoteStatuses = new Set(["draft", "sent"]);
    const pendingQuotations = quotations.filter((q) =>
      pendingQuoteStatuses.has((q.status || "").toLowerCase())
    ).length;

    const paidThisMonth = paidPayments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    return Response.json({
      leads: {
        total: leads.length,
        byStatus: leadsByStatus,
        new: leadsByStatus["new"] || 0,
        contacted: leadsByStatus["contacted"] || 0,
        qualified: leadsByStatus["qualified"] || 0,
        converted: leadsByStatus["converted"] || 0,
      },
      projects: {
        total: projects.length,
        active: activeProjects,
      },
      quotations: {
        total: quotations.length,
        pending: pendingQuotations,
      },
      payments: {
        paidThisMonth,
      },
    });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Dashboard Stats error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
