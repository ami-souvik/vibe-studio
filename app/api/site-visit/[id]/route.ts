import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { QueryCommand, DeleteCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { siteVisitSchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;

    // Direct lookup via GSI1
    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk AND GSI1SK = :sk",
      ExpressionAttributeValues: {
        ":pk": "SITEVISIT",
        ":sk": id,
      },
    });

    const response = await db.send(command);

    if (!response.Items || response.Items.length === 0) {
      return new Response("Not Found", { status: 404 });
    }

    return Response.json(response.Items[0]);
  } catch (error) {
    console.error("GET Site Visit Detail error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;
    const body = await req.json();

    const getCommand = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk AND GSI1SK = :sk",
      ExpressionAttributeValues: { ":pk": "SITEVISIT", ":sk": id },
    });
    const getRes = await db.send(getCommand);
    if (!getRes.Items?.[0]) return new Response("Not Found", { status: 404 });

    const { PK, SK } = getRes.Items[0];

    const result = siteVisitSchema.partial().safeParse(body);
    if (!result.success) return Response.json({ error: result.error.issues }, { status: 400 });

    const data = result.data;
    const now = new Date().toISOString();

    const updateExpression = [];
    const expressionAttributeValues: Record<string, unknown> = {
      ":updatedAt": now,
    };
    const expressionAttributeNames: Record<string, string> = {
      "#updatedAt": "updatedAt",
    };

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        updateExpression.push(`#${key} = :${key}`);
        expressionAttributeValues[`:${key}`] = value;
        expressionAttributeNames[`#${key}`] = key;
      }
    }

    if (updateExpression.length === 0) {
      return Response.json({ message: "No changes" });
    }

    const command = new UpdateCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: { PK, SK },
      UpdateExpression: `set ${updateExpression.join(", ")}, #updatedAt = :updatedAt`,
      ExpressionAttributeValues: expressionAttributeValues,
      ExpressionAttributeNames: expressionAttributeNames,
      ReturnValues: "ALL_NEW",
    });

    const response = await db.send(command);

    const updatedVisit = {
      ...response.Attributes,
      id: id,
    };

    if (data.documents) {
      console.log(
        `Persistent check: Saved ${data.documents.length} documents for Site Visit ${id}`
      );
    }

    return Response.json(updatedVisit);
  } catch (error) {
    console.error("PUT Site Visit error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;

    // Lookup to find PK/SK
    const getCommand = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk AND GSI1SK = :sk",
      ExpressionAttributeValues: { ":pk": "SITEVISIT", ":sk": id },
    });
    const getRes = await db.send(getCommand);
    if (!getRes.Items?.[0]) return new Response("Not Found", { status: 404 });

    const { PK, SK } = getRes.Items[0];

    const command = new DeleteCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: { PK, SK },
    });

    await db.send(command);
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("DELETE Site Visit error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
