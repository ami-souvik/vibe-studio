/**
 * Server Component — fetches initial leads from DynamoDB on the server,
 * eliminates the loading spinner on first paint. Filtering/search still
 * runs client-side via /api/leads in the LeadsClient component.
 */
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { QueryCommand } from "@aws-sdk/lib-dynamodb";
import { deriveOrgId, orgGsi1pk } from "@/lib/auth/tenant";
import { LeadsClient } from "@/components/leads/leads-client";
import { Lead } from "@/types";

export default async function LeadsPage() {
  let initialLeads: Lead[] = [];

  try {
    const session = await getServerSession(authOptions);
    if (session) {
      const orgId = deriveOrgId(session);
      const response = await db.send(
        new QueryCommand({
          TableName: DYNAMO_TABLE_NAME,
          IndexName: "GSI1",
          KeyConditionExpression: "GSI1PK = :pk",
          ExpressionAttributeValues: { ":pk": orgGsi1pk(orgId, "LEAD") },
        })
      );
      initialLeads = (response.Items || []).map((item) => ({
        ...(item as Lead),
        id: (item.id as string) || (item.PK as string)?.split("#")[1],
      }));
    }
  } catch {
    // Fall through to empty initial state — client will re-fetch
  }

  return <LeadsClient initialLeads={initialLeads} />;
}
