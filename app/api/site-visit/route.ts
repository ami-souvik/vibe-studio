import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { siteVisitSchema } from "@/lib/validations";
import { getSessionWithOrg, orgGsi1pk } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const body = await req.json();
    const result = siteVisitSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const parentId = data.projectId ? `PROJECT#${data.projectId}` : `LEAD#${data.leadId}`;

    const newVisit = {
      PK: parentId,
      SK: `SITEVISIT#${id}`,
      GSI1PK: orgGsi1pk(orgId, "SITEVISIT"),
      GSI1SK: id,
      id,
      orgId,
      ...data,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newVisit }));

    return Response.json(newVisit);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Site Visit error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");
    const leadId = searchParams.get("leadId");

    let command;

    if (projectId || leadId) {
      const parentId = projectId ? `PROJECT#${projectId}` : `LEAD#${leadId}`;
      command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
        FilterExpression: "orgId = :orgId",
        ExpressionAttributeValues: {
          ":pk": parentId,
          ":sk": "SITEVISIT#",
          ":orgId": orgId,
        },
      });
    } else {
      command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk",
        ExpressionAttributeValues: {
          ":pk": orgGsi1pk(orgId, "SITEVISIT"),
        },
      });
    }

    const response = await db.send(command);
    const items = (response.Items || []).map((item: Record<string, unknown>) => ({
      ...item,
      id: item.id || (item.SK as string)?.split("#")[1],
    }));
    return Response.json(items);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Site Visit error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
