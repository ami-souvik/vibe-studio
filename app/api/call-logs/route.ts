import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { callLogSchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const leadId = searchParams.get('leadId');

    if (!leadId) return Response.json({ error: "leadId is required" }, { status: 400 });

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
      ExpressionAttributeValues: {
        ":pk": `LEAD#${leadId}`,
        ":sk": "CALL#",
      },
      ScanIndexForward: false, // Latest first
    });

    const response = await db.send(command);
    return Response.json(response.Items || []);
  } catch (error) {
    console.error("GET Call Logs error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const body = await req.json();
    const result = callLogSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const now = new Date().toISOString();
    const timestamp = Date.now();
    const id = crypto.randomUUID();

    const callLogItem = {
      PK: `LEAD#${data.leadId}`,
      SK: `CALL#${timestamp}`,
      id,
      ...data,
      date: now,
    };

    const command = new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: callLogItem,
    });

    await db.send(command);

    // Update Lead's last_contacted_at and next_follow_up
    const updateCommand = new UpdateCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: `LEAD#${data.leadId}`,
        SK: `METADATA#${data.leadId}`,
      },
      UpdateExpression: "SET last_contacted_at = :now, next_follow_up = :followup",
      ExpressionAttributeValues: {
        ":now": now,
        ":followup": data.follow_up_date || "",
      },
    });
    
    await db.send(updateCommand);

    return Response.json(callLogItem);
  } catch (error) {
    console.error("POST Call Log error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
