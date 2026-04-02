import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { inventorySchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import crypto from "crypto";

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk",
      ExpressionAttributeValues: {
        ":pk": "INVENTORY",
      },
    });

    const response = await db.send(command);
    let items = response.Items || [];

    if (category) {
      items = items.filter((item) => item.category === category);
    }
    if (search) {
      const q = search.toLowerCase();
      items = items.filter((item) => item.name.toLowerCase().includes(q));
    }

    return Response.json(items);
  } catch (error) {
    console.error("GET Inventory error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role?.toLowerCase() !== "admin") {
      return new Response("Unauthorized", { status: 401 });
    }

    const body = await req.json();
    const result = inventorySchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const inventoryItem = {
      PK: `INVENTORY#${id}`,
      SK: `METADATA#${id}`,
      GSI1PK: `INVENTORY`,
      GSI1SK: id,
      id,
      ...data,
      updatedAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: inventoryItem }));

    return Response.json(inventoryItem);
  } catch (error) {
    console.error("POST Inventory error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
