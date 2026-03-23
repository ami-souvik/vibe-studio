import { NextRequest, NextResponse } from "next/server";
import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";
import { leadSchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status');
    const sourceFilter = searchParams.get('source');
    const searchQuery = searchParams.get('search');

    // Currently searching by GSI1 (PK=LEAD)
    let command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk",
      ExpressionAttributeValues: {
        ":pk": "LEAD",
      },
    });

    const response = await db.send(command);
    let items = (response.Items || []).filter(item => item.PK?.startsWith('LEAD#'));

    // Filter in-memory for MVP if DynamoDB filtering is complex (e.g. status/source)
    if (statusFilter) items = items.filter(item => item.status === statusFilter);
    if (sourceFilter) items = items.filter(item => item.source === sourceFilter);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter(item => 
        item.name.toLowerCase().includes(q) || 
        item.phone.toLowerCase().includes(q)
      );
    }

    return Response.json(items);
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
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    
    // Auto-create Task for tomorrow
    const taskId = crypto.randomUUID();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dueDate = tomorrow.toISOString().split('T')[0];

    const leadItem = {
      PK: `LEAD#${id}`,
      SK: `METADATA#${id}`,
      GSI1PK: `LEAD`,
      GSI1SK: `${id}`,
      GSI2PK: `USER#${userId}`,
      GSI2SK: `LEAD#${data.status}`,
      id,
      ...data,
      lead_score: data.lead_score || 0,
      createdAt: now,
      updatedAt: now,
    };

    const taskItem = {
      PK: `TASK#${taskId}`,
      SK: `TASK#${taskId}`,
      GSI1PK: `USER#${userId}`,
      GSI1SK: `TASK#pending#${dueDate}`,
      id: taskId,
      entityType: "lead",
      entityId: id,
      title: "Initial contact",
      dueDate: dueDate,
      status: "pending",
      assigned_to: userId,
      createdAt: now,
    };

    // Use BatchWrite to ensure both are created (or just two Puts)
    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: leadItem }));
    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: taskItem }));

    return Response.json(leadItem);
  } catch (error) {
    console.error("POST Lead error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
