import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { taskSchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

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
      GSI1PK: `USER#${data.assigned_to}`,
      GSI1SK: `TASK#${data.status}#${data.dueDate}`,
      id,
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    const command = new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: newTask,
    });

    await db.send(command);

    return Response.json(newTask);
  } catch (error) {
    console.error("POST Task error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const entityId = searchParams.get("entityId");
    const entityType = searchParams.get("entityType");
    const assignedTo = searchParams.get("assignedTo");

    if (assignedTo) {
      const command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk AND begins_with(GSI1SK, :sk)",
        ExpressionAttributeValues: {
          ":pk": `USER#${assignedTo}`,
          ":sk": "TASK#",
        },
      });
      const response = await db.send(command);
      return Response.json(response.Items || []);
    }

    if (!entityId || !entityType) {
      const command = new ScanCommand({
        TableName: DYNAMO_TABLE_NAME,
        FilterExpression: "begins_with(SK, :sk)",
        ExpressionAttributeValues: {
          ":sk": "TASK#",
        },
      });
      const response = await db.send(command);
      return Response.json(response.Items || []);
    }

    const PK = entityType === "project" ? `PROJECT#${entityId}` : `LEAD#${entityId}`;

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
      ExpressionAttributeValues: {
        ":pk": PK,
        ":sk": "TASK#",
      },
    });

    const response = await db.send(command);
    const items = (response.Items || []).map((item) => ({
      ...item,
      id: item.id || (item.SK as string).split("#")[1],
    }));
    return Response.json(items);
  } catch (error) {
    console.error("GET Tasks error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
