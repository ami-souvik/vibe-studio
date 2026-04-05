import { NextResponse } from "next/server";
import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { transactionSchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import crypto from "crypto";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk",
      ExpressionAttributeValues: {
        ":pk": "TRANSACTIONS",
      },
      ScanIndexForward: false, // newest first
    });

    const response = await db.send(command);
    const items = (response.Items || []).map((item) => ({
      ...item,
      id: item.id || (item.PK as string)?.split("#")[1],
    }));

    return NextResponse.json(items);
  } catch (error) {
    console.error("GET Transactions error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const userId = session.user.id;
    const body = await req.json();
    const result = transactionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const transactionItem = {
      PK: `TRANSACTION#${id}`,
      SK: `METADATA#${id}`,
      GSI1PK: `TRANSACTIONS`,
      GSI1SK: `${data.date}#${id}`,
      GSI2PK: `USER#${userId}`,
      GSI2SK: `TRANSACTION#${data.date}#${id}`,
      id,
      ...data,
      recordedBy: userId,
      createdAt: now,
      updatedAt: now,
    };

    await db.send(
      new PutCommand({
        TableName: DYNAMO_TABLE_NAME,
        Item: transactionItem,
      })
    );

    return NextResponse.json(transactionItem);
  } catch (error) {
    console.error("POST Transaction error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
