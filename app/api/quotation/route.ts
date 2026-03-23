import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { quotationSchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const body = await req.json();
    const result = quotationSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.errors }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const newQuotation = {
      PK: `PROJECT#${data.projectId}`,
      SK: `QUOTATION#${id}`,
      id,
      ...data,
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };

    const command = new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: newQuotation,
    });

    await db.send(command);

    return Response.json(newQuotation);
  } catch (error) {
    console.error("POST Quotation error:", error);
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
        ":sk": "QUOTATION#",
      },
      ScanIndexForward: false, // get latest by sorting SK desc (actually UUID doesn't sort by date usually, but good enough for MVP)
    });

    const response = await db.send(command);
    return Response.json(response.Items || []);
  } catch (error) {
    console.error("GET Quotation error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
