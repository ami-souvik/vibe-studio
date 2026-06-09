import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";

// List sessions for the current user
export async function GET() {
  try {
    const { session } = await getSessionWithOrg();
    if (!session.user?.email) return new Response("Unauthorized", { status: 401 });

    const userEmail = session.user.email;

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
      ExpressionAttributeValues: { ":pk": `USER#${userEmail}`, ":sk": "SESSION#" },
      ScanIndexForward: false,
    });

    const response = await db.send(command);
    return Response.json(
      response.Items?.map((item) => ({
        id: item.id,
        title: item.title,
        createdAt: item.createdAt,
        lastMessageAt: item.lastMessageAt,
      })) || []
    );
  } catch (error) {
    console.error("Sessions GET error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

// Create a new session
export async function POST(req: Request) {
  try {
    const { session } = await getSessionWithOrg();
    if (!session.user?.email) return new Response("Unauthorized", { status: 401 });

    const userEmail = session.user.email;
    const { title } = await req.json().catch(() => ({ title: "New Chat" }));

    const sessionId = crypto.randomUUID();
    const now = new Date().toISOString();

    const item = {
      PK: `USER#${userEmail}`,
      SK: `SESSION#${sessionId}`,
      id: sessionId,
      title: title || "New Chat",
      createdAt: now,
      lastMessageAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: item }));

    return Response.json({ id: sessionId, title: item.title, createdAt: now });
  } catch (error) {
    console.error("Sessions POST error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

// Delete a session (and its messages)
export async function DELETE(req: Request) {
  try {
    const { session } = await getSessionWithOrg();
    if (!session.user?.email) return new Response("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("id");
    if (!sessionId) return new Response("Missing id", { status: 400 });

    const userEmail = session.user.email;

    // Delete session metadata
    await db.send(
      new DeleteCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: { PK: `USER#${userEmail}`, SK: `SESSION#${sessionId}` },
      })
    );

    // Fetch and delete all session messages
    const msgQuery = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
      ExpressionAttributeValues: {
        ":pk": `USER#${userEmail}`,
        ":sk": `SMSG#${sessionId}#`,
      },
    });
    const msgs = await db.send(msgQuery);
    for (const msg of msgs.Items || []) {
      await db.send(
        new DeleteCommand({
          TableName: DYNAMO_TABLE_NAME,
          Key: { PK: msg.PK, SK: msg.SK },
        })
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Sessions DELETE error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
