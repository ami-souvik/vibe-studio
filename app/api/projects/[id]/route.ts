import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { GetCommand, DeleteCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { projectSchema } from "@/lib/validations";
import { getSessionWithOrg } from "@/lib/auth/tenant";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const response = await db.send(
      new GetCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: { PK: `PROJECT#${id}`, SK: `METADATA#${id}` },
      })
    );

    if (!response.Item) return new Response("Not Found", { status: 404 });
    if (response.Item.orgId && response.Item.orgId !== orgId) {
      return new Response("Forbidden", { status: 403 });
    }

    return Response.json(response.Item);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Project error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;
    const body = await req.json();

    const existing = await db.send(
      new GetCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: { PK: `PROJECT#${id}`, SK: `METADATA#${id}` },
      })
    );
    if (!existing.Item) return new Response("Not Found", { status: 404 });
    if (existing.Item.orgId && existing.Item.orgId !== orgId) {
      return new Response("Forbidden", { status: 403 });
    }

    const result = projectSchema.partial().safeParse(body);
    if (!result.success) return Response.json({ error: result.error.issues }, { status: 400 });

    const data = result.data;
    const now = new Date().toISOString();

    const updateExpression: string[] = [];
    const expressionAttributeValues: Record<string, unknown> = { ":updatedAt": now };
    const expressionAttributeNames: Record<string, string> = { "#updatedAt": "updatedAt" };

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        updateExpression.push(`#${key} = :${key}`);
        expressionAttributeValues[`:${key}`] = value;
        expressionAttributeNames[`#${key}`] = key;
      }
    }

    if (updateExpression.length === 0) return Response.json({ message: "No changes" });

    const response = await db.send(
      new UpdateCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: { PK: `PROJECT#${id}`, SK: `METADATA#${id}` },
        UpdateExpression: `SET ${updateExpression.join(", ")}, #updatedAt = :updatedAt`,
        ExpressionAttributeValues: expressionAttributeValues,
        ExpressionAttributeNames: expressionAttributeNames,
        ReturnValues: "ALL_NEW",
      })
    );

    return Response.json({ ...response.Attributes, id });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("PUT Project error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const existing = await db.send(
      new GetCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: { PK: `PROJECT#${id}`, SK: `METADATA#${id}` },
      })
    );
    if (!existing.Item) return new Response("Not Found", { status: 404 });
    if (existing.Item.orgId && existing.Item.orgId !== orgId) {
      return new Response("Forbidden", { status: 403 });
    }

    await db.send(
      new DeleteCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: { PK: `PROJECT#${id}`, SK: `METADATA#${id}` },
      })
    );

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("DELETE Project error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
