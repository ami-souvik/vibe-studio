import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { taskSchema } from "@/lib/validations";
import { getSessionWithOrg, orgGsi1pk } from "@/lib/auth/tenant";
import crypto from "crypto";

/**
 * Builds the GSI2PK key used for org-wide task listing.
 * Pattern: ORG#<orgId>#TASK
 * GSI2SK: <status>#<dueDate>#<id>  (sortable by status then date)
 */
function taskGsi2pk(orgId: string) {
  return `${orgGsi1pk(orgId, "TASK")}`;
}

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
    const assignee = data.assigned_to === "current-user" ? userId : data.assigned_to;

    const PK = data.entityType === "project" ? `PROJECT#${data.entityId}` : `LEAD#${data.entityId}`;

    const newTask = {
      PK,
      SK: `TASK#${id}`,
      // GSI1: user-scoped task queries ("my tasks")
      GSI1PK: `USER#${assignee}`,
      GSI1SK: `TASK#${data.status}#${data.dueDate}`,
      // GSI2: org-scoped global task listing (replaces expensive Scan)
      GSI2PK: taskGsi2pk(orgId),
      GSI2SK: `${data.status}#${data.dueDate}#${id}`,
      id,
      orgId,
      ...data,
      assigned_to: assignee,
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
    void userId;

    const { searchParams } = new URL(req.url);
    const entityId = searchParams.get("entityId");
    const entityType = searchParams.get("entityType");
    const assignedTo = searchParams.get("assignedTo");
    const status = searchParams.get("status");

    // ── User-scoped: tasks assigned to a specific user ──
    if (assignedTo) {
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

    // ── Entity-scoped: tasks for a specific lead or project ──
    if (entityId && entityType) {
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
    }

    // ── Global task list: org-scoped via GSI2 (no Scan needed) ──
    const keyCondition = status ? "GSI2PK = :pk AND begins_with(GSI2SK, :sk)" : "GSI2PK = :pk";

    const exprValues: Record<string, string> = { ":pk": taskGsi2pk(orgId) };
    if (status) exprValues[":sk"] = `${status}#`;

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI2",
      KeyConditionExpression: keyCondition,
      ExpressionAttributeValues: exprValues,
      ScanIndexForward: true,
    });

    const response = await db.send(command);
    return Response.json(response.Items || []);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Tasks error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
