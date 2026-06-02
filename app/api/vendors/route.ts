import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { vendorSchema } from "@/lib/validations";
import { getSessionWithOrg, orgGsi1pk } from "@/lib/auth/tenant";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const { orgId } = await getSessionWithOrg();

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk",
      ExpressionAttributeValues: {
        ":pk": orgGsi1pk(orgId, "VENDOR"),
      },
    });

    const response = await db.send(command);
    let items = response.Items || [];

    if (category) {
      items = items.filter((item) => item.category === category);
    }
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (item) =>
          (item.name as string).toLowerCase().includes(q) ||
          (item.contactPerson as string).toLowerCase().includes(q)
      );
    }

    return Response.json(items);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Vendors error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();

    if (session.user.role?.toLowerCase() !== "admin") {
      return new Response("Forbidden: admin role required", { status: 403 });
    }

    const body = await req.json();
    const result = vendorSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const vendorItem = {
      PK: `VENDOR#${id}`,
      SK: `METADATA#${id}`,
      GSI1PK: orgGsi1pk(orgId, "VENDOR"),
      GSI1SK: id,
      id,
      orgId,
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: vendorItem }));

    return Response.json(vendorItem);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Vendor error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
