import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { QueryCommand, PutCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;

    // Use GSI1 to find the quotation by its ID
    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk AND GSI1SK = :sk",
      ExpressionAttributeValues: {
        ":pk": "QUOTATION",
        ":sk": id,
      },
    });

    const response = await db.send(command);

    if (!response.Items || response.Items.length === 0) {
      return new Response("Not Found", { status: 404 });
    }

    return Response.json(response.Items[0]);
  } catch (error) {
    console.error("GET Quotation by ID error:", error);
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

    // To update in DynamoDB without full PK, we still need the PK if we use PutCommand
    // OR we use GSI to find the PK first
    const getCommand = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk AND GSI1SK = :sk",
      ExpressionAttributeValues: { ":pk": "QUOTATION", ":sk": id },
    });

    const getRes = await db.send(getCommand);
    if (!getRes.Items?.[0]) return new Response("Not Found", { status: 404 });

    const existing = getRes.Items[0];
    const updatedQuotation = {
      ...existing,
      ...body,
      updatedAt: new Date().toISOString(),
    };

    const putCommand = new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: updatedQuotation,
    });

    await db.send(putCommand);
    return Response.json(updatedQuotation);
  } catch (error) {
    console.error("PUT Quotation error:", error);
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
      ExpressionAttributeValues: { ":pk": "QUOTATION", ":sk": id },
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
    console.error("DELETE Quotation error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
