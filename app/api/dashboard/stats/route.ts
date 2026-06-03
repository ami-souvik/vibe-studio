import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { getSessionWithOrg, orgGsi1pk } from "@/lib/auth/tenant";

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

    // Run all queries in parallel
    const [leadsRes, projectsRes, quotationsRes, paymentsRes] = await Promise.all([
      db.send(
        new QueryCommand({
          TableName: DYNAMO_TABLE_NAME,
          IndexName: "GSI1",
          KeyConditionExpression: "GSI1PK = :pk",
          ExpressionAttributeValues: { ":pk": orgGsi1pk(orgId, "LEAD") },
          ProjectionExpression: "id, #s",
          ExpressionAttributeNames: { "#s": "status" },
        })
      ),
      db.send(
        new QueryCommand({
          TableName: DYNAMO_TABLE_NAME,
          IndexName: "GSI1",
          KeyConditionExpression: "GSI1PK = :pk",
          ExpressionAttributeValues: { ":pk": orgGsi1pk(orgId, "PROJECT") },
          ProjectionExpression: "id, #s",
          ExpressionAttributeNames: { "#s": "status" },
        })
      ),
      db.send(
        new QueryCommand({
          TableName: DYNAMO_TABLE_NAME,
          IndexName: "GSI1",
          KeyConditionExpression: "GSI1PK = :pk",
          ExpressionAttributeValues: { ":pk": orgGsi1pk(orgId, "QUOTATION") },
          ProjectionExpression: "id, #s",
          ExpressionAttributeNames: { "#s": "status" },
        })
      ),
      db.send(
        new QueryCommand({
          TableName: DYNAMO_TABLE_NAME,
          IndexName: "GSI1",
          KeyConditionExpression: "GSI1PK = :pk",
          FilterExpression: "#s = :paid AND createdAt >= :monthStart",
          ExpressionAttributeValues: {
            ":pk": orgGsi1pk(orgId, "PAYMENT"),
            ":paid": "paid",
            ":monthStart": monthStart,
          },
          ExpressionAttributeNames: { "#s": "status" },
          ProjectionExpression: "id, amount, #s",
        })
      ),
    ]);

    const leads = leadsRes.Items || [];
    const projects = projectsRes.Items || [];
    const quotations = quotationsRes.Items || [];
    const paidPayments = paymentsRes.Items || [];

    // Aggregate
    const leadsByStatus = leads.reduce(
      (acc, l) => {
        const s = (l.status as string) || "unknown";
        acc[s] = (acc[s] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const activeStatuses = new Set(["planning", "in_progress"]);
    const activeProjects = projects.filter((p) => activeStatuses.has(p.status as string)).length;

    const pendingQuoteStatuses = new Set(["draft", "sent"]);
    const pendingQuotations = quotations.filter((q) =>
      pendingQuoteStatuses.has(q.status as string)
    ).length;

    const paidThisMonth = paidPayments.reduce((sum, p) => sum + ((p.amount as number) || 0), 0);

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
