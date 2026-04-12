import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { GetCommand, UpdateCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { leadSchema } from "@/lib/validations";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;

    const command = new GetCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: `LEAD#${id}`,
        SK: `METADATA#${id}`,
      },
    });

    const response = await db.send(command);

    if (!response.Item) return new Response("Not Found", { status: 404 });

    return Response.json(response.Item);
  } catch (error) {
    console.error("GET Lead error:", error);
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

    // Partial update validation
    const result = leadSchema.partial().safeParse(body);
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

        // Keep GSI2SK in sync if status changes
        if (key === "status") {
          updateExpression.push(`GSI2SK = :gsi2sk`);
          expressionAttributeValues[`:gsi2sk`] = `LEAD#${value}`;
        }
      }
    }

    if (updateExpression.length === 0) {
      return Response.json({ message: "No changes" });
    }

    const command = new UpdateCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: `LEAD#${id}`,
        SK: `METADATA#${id}`,
      },
      UpdateExpression: `set ${updateExpression.join(", ")}, #updatedAt = :updatedAt`,
      ExpressionAttributeValues: expressionAttributeValues,
      ExpressionAttributeNames: expressionAttributeNames,
      ReturnValues: "ALL_NEW",
    });

    const response = await db.send(command);

    // Ensure id is present in the response
    const updatedLead = {
      ...response.Attributes,
      id: id,
    };

    if (data.documents) {
      console.log(`Persistent check: Saved ${data.documents.length} documents for Lead ${id}`);
    }

    return Response.json(updatedLead);
  } catch (error) {
    console.error("PUT Lead error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;

    const command = new DeleteCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: `LEAD#${id}`,
        SK: `METADATA#${id}`,
      },
    });

    await db.send(command);

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("DELETE Lead error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
