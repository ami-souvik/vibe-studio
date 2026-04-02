import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { UpdateCommand, QueryCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { inventorySchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk AND GSI1SK = :sk",
      ExpressionAttributeValues: {
        ":pk": "INVENTORY",
        ":sk": id,
      },
    });

    const response = await db.send(command);
    if (!response.Items || response.Items.length === 0) {
      return new Response("Not Found", { status: 404 });
    }

    return Response.json(response.Items[0]);
  } catch (error) {
    console.error("GET Inventory item error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role?.toLowerCase() !== "admin") {
      return new Response("Unauthorized", { status: 401 });
    }

    const resolvedParams = await params;
    const id = resolvedParams.id;
    const body = await req.json();

    const result = inventorySchema.partial().safeParse(body);
    if (!result.success) return Response.json({ error: result.error.issues }, { status: 400 });

    const data = result.data;
    const updateParts: string[] = ["updatedAt = :now"];
    const attrValues: Record<string, unknown> = { ":now": new Date().toISOString() };
    const attrNames: Record<string, string> = {};

    for (const [key, value] of Object.entries(data)) {
      if (value !== undefined) {
        updateParts.push(`#${key} = :${key}`);
        attrValues[`:${key}`] = value;
        attrNames[`#${key}`] = key;
      }
    }

    const command = new UpdateCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: `INVENTORY#${id}`,
        SK: `METADATA#${id}`,
      },
      UpdateExpression: `SET ${updateParts.join(", ")}`,
      ExpressionAttributeValues: attrValues,
      ExpressionAttributeNames: Object.keys(attrNames).length > 0 ? attrNames : undefined,
      ReturnValues: "ALL_NEW",
    });

    const response = await db.send(command);
    return Response.json(response.Attributes);
  } catch (error) {
    console.error("PUT Inventory error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role?.toLowerCase() !== "admin") {
      return new Response("Unauthorized", { status: 401 });
    }

    const resolvedParams = await params;
    const id = resolvedParams.id;

    const command = new DeleteCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: `INVENTORY#${id}`,
        SK: `METADATA#${id}`,
      },
    });

    await db.send(command);
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("DELETE Inventory error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
