import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { QueryCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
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

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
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
