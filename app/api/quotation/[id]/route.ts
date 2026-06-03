import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { QueryCommand, PutCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { getSessionWithOrg, orgGsi1pk } from "@/lib/auth/tenant";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const response = await db.send(
      new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk AND GSI1SK = :sk",
        ExpressionAttributeValues: {
          ":pk": orgGsi1pk(orgId, "QUOTATION"),
          ":sk": id,
        },
      })
    );

    if (!response.Items?.length) {
      return new Response("Not Found", { status: 404 });
    }

    return Response.json(response.Items[0]);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Quotation by ID error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;
    const body = await req.json();

    // Fetch by org-scoped GSI1PK to resolve PK/SK
    const getRes = await db.send(
      new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk AND GSI1SK = :sk",
        ExpressionAttributeValues: {
          ":pk": orgGsi1pk(orgId, "QUOTATION"),
          ":sk": id,
        },
      })
    );

    if (!getRes.Items?.[0]) return new Response("Not Found", { status: 404 });

    const existing = getRes.Items[0];

    if (existing.orgId && existing.orgId !== orgId) {
      return new Response("Forbidden", { status: 403 });
    }

    const updatedQuotation = {
      ...existing,
      ...body,
      // Preserve immutable DynamoDB / tenant fields
      PK: existing.PK,
      SK: existing.SK,
      GSI1PK: existing.GSI1PK,
      GSI1SK: existing.GSI1SK,
      orgId: existing.orgId,
      id: existing.id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString(),
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: updatedQuotation }));

    return Response.json(updatedQuotation);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("PUT Quotation error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { orgId } = await getSessionWithOrg();
    const { id } = await params;

    const getRes = await db.send(
      new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk AND GSI1SK = :sk",
        ExpressionAttributeValues: {
          ":pk": orgGsi1pk(orgId, "QUOTATION"),
          ":sk": id,
        },
      })
    );

    if (!getRes.Items?.[0]) return new Response("Not Found", { status: 404 });

    const { PK, SK, orgId: itemOrgId } = getRes.Items[0];

    if (itemOrgId && itemOrgId !== orgId) {
      return new Response("Forbidden", { status: 403 });
    }

    await db.send(new DeleteCommand({ TableName: DYNAMO_TABLE_NAME, Key: { PK, SK } }));

    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("DELETE Quotation error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
