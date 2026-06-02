import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { taskSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
    const userId = session.user.id;

    const body = await req.json();
    const result = taskSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const PK = data.entityType === "project" ? `PROJECT#${data.entityId}` : `LEAD#${data.entityId}`;

    const newTask = {
      PK,
      SK: `TASK#${id}`,
      GSI1PK: `USER#${data.assigned_to === "current-user" ? userId : data.assigned_to}`,
      GSI1SK: `TASK#${data.status}#${data.dueDate}`,
      id,
      orgId,
      ...data,
      assigned_to: data.assigned_to === "current-user" ? userId : data.assigned_to,
      createdAt: now,
      updatedAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newTask }));

    return Response.json(newTask);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Task error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
    const userId = session.user.id;

    const { searchParams } = new URL(req.url);
    const entityId = searchParams.get("entityId");
    const entityType = searchParams.get("entityType");
    const assignedTo = searchParams.get("assignedTo");

    if (assignedTo) {
      // Tasks assigned to a specific user — filter by orgId for tenant isolation
      const command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk AND begins_with(GSI1SK, :sk)",
        FilterExpression: "orgId = :orgId",
        ExpressionAttributeValues: {
          ":pk": `USER#${assignedTo}`,
          ":sk": "TASK#",
          ":orgId": orgId,
        },
      });
      const response = await db.send(command);
      return Response.json(response.Items || []);
    }

    if (!entityId || !entityType) {
      // Global task list — org-scoped scan by filtering on orgId
      // Note: a full Scan is expensive; the global tasks view should always
      // pass an assignedTo or entityId in practice.
      const command = new ScanCommand({
        TableName: DYNAMO_TABLE_NAME,
        FilterExpression: "begins_with(SK, :sk) AND orgId = :orgId",
        ExpressionAttributeValues: {
          ":sk": "TASK#",
          ":orgId": orgId,
        },
      });
      const response = await db.send(command);
      return Response.json(response.Items || []);
    }

    const PK = entityType === "project" ? `PROJECT#${entityId}` : `LEAD#${entityId}`;

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
      FilterExpression: "orgId = :orgId",
      ExpressionAttributeValues: {
        ":pk": PK,
        ":sk": "TASK#",
        ":orgId": orgId,
      },
    });

    const response = await db.send(command);
    const items = (response.Items || []).map((item) => ({
      ...item,
      id: item.id || (item.SK as string).split("#")[1],
    }));
    return Response.json(items);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Tasks error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
