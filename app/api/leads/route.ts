import { NextRequest, NextResponse } from "next-response"; // Wait, "next/server"
import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { leadSchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const userId = session.user.id;

    // Fetch leads. GSI2 fetches by user id, but for now let's just use GSI1 PK = LEAD.
    // Or we use GSI2 with PK=USER#userId and SK begins with LEAD#
    // Let's assume MVP we just get user's assigned leads.
    // If not, we can query GSI1
    
    // As per schema, GSI2: GSI2PK: USER#<userId>, GSI2SK begins_with LEAD#
    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI2",
      KeyConditionExpression: "GSI2PK = :pk AND begins_with(GSI2SK, :sk)",
      ExpressionAttributeValues: {
        ":pk": `USER#${userId}`,
        ":sk": "LEAD#",
      },
    });

    const response = await db.send(command);
    
    return Response.json(response.Items || []);
  } catch (error) {
    console.error("GET Leads error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const userId = session.user.id;
    const body = await req.json();
    const result = leadSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.errors }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newLead = {
      PK: `LEAD#${id}`,
      SK: `METADATA#${id}`,
      GSI1PK: `LEAD`,
      GSI1SK: `${data.status}#${now}`,
      GSI2PK: `USER#${userId}`,
      GSI2SK: `LEAD#${data.status}`,
      id,
      ...data,
      call_summaries: [],
      createdAt: now,
      updatedAt: now,
    };

    const command = new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: newLead,
    });

    await db.send(command);

    return Response.json(newLead);
  } catch (error) {
    console.error("POST Lead error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
