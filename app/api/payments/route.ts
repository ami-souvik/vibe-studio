import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { paymentSchema } from "@/lib/validations";
import { getSessionWithOrg, orgGsi1pk } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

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
      GSI1PK: orgGsi1pk(orgId, "PAYMENT"),
      GSI1SK: id,
      id,
      orgId,
      ...data,
      recordedAt: now,
      createdAt: now,
      updatedAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newPayment }));

    return Response.json(newPayment);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Payment error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId");

    let command;

    if (projectId) {
      command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
        FilterExpression: "orgId = :orgId",
        ExpressionAttributeValues: {
          ":pk": `PROJECT#${projectId}`,
          ":sk": "PAYMENT#",
          ":orgId": orgId,
        },
      });
    } else {
      command = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk",
        ExpressionAttributeValues: {
          ":pk": orgGsi1pk(orgId, "PAYMENT"),
        },
      });
    }

    const response = await db.send(command);
    return Response.json(response.Items || []);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Payment error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
