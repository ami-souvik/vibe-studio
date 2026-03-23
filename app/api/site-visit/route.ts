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
      return Response.json({ error: result.error.errors }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    // Typically attached to a Project or a Lead. For simplicity we check projectId first
    const parentId = data.projectId ? `PROJECT#${data.projectId}` : `LEAD#${data.leadId}`;

    if (!data.projectId && !data.leadId) {
       return Response.json({ error: "Either projectId or leadId is required" }, { status: 400 });
    }

    const newVisit = {
      PK: parentId,
      SK: `SITEVISIT#${id}`,
      id,
      ...data,
      status: "draft", // draft project state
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
    const projectId = searchParams.get('projectId');
    const leadId = searchParams.get('leadId');

    const parentId = projectId ? `PROJECT#${projectId}` : `LEAD#${leadId}`;

    if (!projectId && !leadId) {
       return Response.json({ error: "Either projectId or leadId is required" }, { status: 400 });
    }

    // Query site visits for a project/lead
    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
      ExpressionAttributeValues: {
        ":pk": parentId,
        ":sk": "SITEVISIT#",
      },
    });

    const response = await db.send(command);
    return Response.json(response.Items || []);
  } catch (error) {
    console.error("GET Site Visit error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
