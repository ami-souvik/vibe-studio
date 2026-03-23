import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { paymentSchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const body = await req.json();
    const result = paymentSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newPayment = {
      PK: `PROJECT#${data.projectId}`,
      SK: `PAYMENT#${id}`,
      id,
      ...data,
      recordedAt: now,
      createdAt: now,
      updatedAt: now,
    };

    const command = new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: newPayment,
    });

    await db.send(command);

    return Response.json(newPayment);
  } catch (error) {
    console.error("POST Payment error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get('projectId');

    if (!projectId) {
       return Response.json({ error: "projectId is required" }, { status: 400 });
    }

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
      ExpressionAttributeValues: {
        ":pk": `PROJECT#${projectId}`,
        ":sk": "PAYMENT#",
      },
    });

    const response = await db.send(command);
    return Response.json(response.Items || []);
  } catch (error) {
    console.error("GET Payment error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
