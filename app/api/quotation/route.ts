import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { quotationSchema } from "@/lib/validations";
import { getSessionWithOrg, orgGsi1pk } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const body = await req.json();
    const result = quotationSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;

    if (!data.projectId && !data.leadId) {
      return Response.json({ error: "projectId or leadId is required" }, { status: 400 });
    }

    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const parentId = data.leadId ? `LEAD#${data.leadId}` : `PROJECT#${data.projectId}`;

    const newQuotation = {
      PK: parentId,
      SK: `QUOTATION#${id}`,
      GSI1PK: orgGsi1pk(orgId, "QUOTATION"),
      GSI1SK: id,
      id,
      orgId,
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newQuotation }));

    return Response.json(newQuotation);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Quotation error:", error);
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
      const parentId = leadId ? `LEAD#${leadId}` : `PROJECT#${projectId}`;
      // Parent-scoped query: filter by orgId for defense-in-depth
      command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
        FilterExpression: "orgId = :orgId",
        ExpressionAttributeValues: {
          ":pk": parentId,
          ":sk": "QUOTATION#",
          ":orgId": orgId,
        },
      });
    } else {
      // Global list: use org-scoped GSI1PK
      command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk",
        ExpressionAttributeValues: {
          ":pk": orgGsi1pk(orgId, "QUOTATION"),
        },
      });
    }

    const response = await db.send(command);
    return Response.json(response.Items || []);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Quotation error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
