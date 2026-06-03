import { NextResponse } from "next/server";
import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { transactionSchema } from "@/lib/validations";
import { getSessionWithOrg, orgGsi1pk } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk",
      ...(projectId && {
        FilterExpression: "projectId = :pid",
        ExpressionAttributeValues: {
          ":pk": orgGsi1pk(orgId, "TRANSACTION"),
          ":pid": projectId,
        },
      }),
      ...(!projectId && {
        ExpressionAttributeValues: {
          ":pk": orgGsi1pk(orgId, "TRANSACTION"),
        },
      }),
      ScanIndexForward: false, // newest first
    });

    const response = await db.send(command);
    const items = (response.Items || []).map((item) => ({
      ...item,
      id: item.id || (item.PK as string)?.split("#")[1],
    }));

    return NextResponse.json(items);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Transactions error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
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
      GSI1PK: orgGsi1pk(orgId, "TRANSACTION"),
      GSI1SK: `${data.date}#${id}`,
      GSI2PK: `USER#${userId}`,
      GSI2SK: `TRANSACTION#${data.date}#${id}`,
      id,
      orgId,
      ...data,
      recordedBy: userId,
      createdAt: now,
      updatedAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: transactionItem }));

    return NextResponse.json(transactionItem);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Transaction error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
