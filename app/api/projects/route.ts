import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { projectSchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const userId = session.user.id;

    // Fetch projects assigned to the supervisor using GSI2
    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI2",
      KeyConditionExpression: "GSI2PK = :pk AND begins_with(GSI2SK, :sk)",
      ExpressionAttributeValues: {
        ":pk": `USER#${userId}`,
        ":sk": "PROJECT#",
      },
    });

    const response = await db.send(command);
    return Response.json(response.Items || []);
  } catch (error) {
    console.error("GET Projects error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const userId = session.user.id;
    const body = await req.json();
    const result = projectSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const supervisor = data.supervisorId === "current-user" ? userId : (data.supervisorId || userId);

    const newProject = {
      PK: `PROJECT#${id}`,
      SK: `METADATA#${id}`,
      GSI1PK: `DOCUMENT`, // generic type
      GSI1SK: `${data.status}#${now}`,
      GSI2PK: `USER#${supervisor}`, // Supervisor
      GSI2SK: `PROJECT#${data.status}`,
      id,
      supervisorId: supervisor,
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    const command = new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: newProject,
    });

    await db.send(command);

    // Update Lead status if leadId is provided
    if (data.leadId) {
      const updateLeadCmd = new UpdateCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: { PK: `LEAD#${data.leadId}`, SK: `METADATA#${data.leadId}` },
        UpdateExpression: "SET #s = :status, updatedAt = :now",
        ExpressionAttributeNames: { "#s": "status" },
        ExpressionAttributeValues: { ":status": "converted", ":now": now }
      });
      await db.send(updateLeadCmd);
    }

    return Response.json(newProject);
  } catch (error) {
    console.error("POST Project error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
