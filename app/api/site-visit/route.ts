import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { siteVisitSchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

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
      GSI1PK: `SITEVISIT`,
      GSI1SK: id,
      id,
      ...data,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };

    const command = new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: newVisit,
    });

    await db.send(command);

    return Response.json(newVisit);
  } catch (error) {
    console.error("POST Site Visit error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");
    const leadId = searchParams.get("leadId");

    let command;

    if (projectId || leadId) {
      const parentId = projectId ? `PROJECT#${projectId}` : `LEAD#${leadId}`;
      command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
        ExpressionAttributeValues: {
          ":pk": parentId,
          ":sk": "SITEVISIT#",
        },
      });
    } else {
      // Fetch all site visits using GSI1
      command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk",
        ExpressionAttributeValues: {
          ":pk": "SITEVISIT",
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
    console.error("GET Site Visit error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
