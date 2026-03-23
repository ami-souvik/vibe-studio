import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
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
      return Response.json({ error: result.error.errors }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const parentId = data.projectId ? `PROJECT#${data.projectId}` : `LEAD#${data.leadId}`;

    if (!data.projectId && !data.leadId) {
       return Response.json({ error: "Either projectId or leadId is required" }, { status: 400 });
    }

    const newTask = {
      PK: parentId,
      SK: `TASK#${id}`,
      id,
      ...data,
      GSI1PK: "TASK",
      GSI1SK: `${data.status}#${data.dueDate}`,
      GSI2PK: `USER#${data.assigned_to}`,
      GSI2SK: `TASK#${data.status}`,
      subtasks: [],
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

    const userId = session.user.id;
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get('filter'); // "my" or specific "projectId"
    const projectId = searchParams.get('projectId');

    let command;

    if (projectId) {
      command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
        ExpressionAttributeValues: {
          ":pk": `PROJECT#${projectId}`,
          ":sk": "TASK#",
        },
      });
    } else {
       // get user's assigned tasks
       command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI2",
        KeyConditionExpression: "GSI2PK = :pk AND begins_with(GSI2SK, :sk)",
        ExpressionAttributeValues: {
          ":pk": `USER#${userId}`,
          ":sk": "TASK#",
        },
      });
    }

    if (command) {
      const response = await db.send(command);
      return Response.json(response.Items || []);
    }
  } catch (error) {
    console.error("GET Task error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
