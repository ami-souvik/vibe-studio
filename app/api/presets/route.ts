import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { PRODUCT_CATALOG } from "@/lib/catalog";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const command = new GetCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: "PRESETS",
        SK: "LATEST"
      }
    });

    const response = await db.send(command);
    // If no presets in DB, return the hardcoded PRODUCT_CATALOG as initial presets
    if (!response.Item) {
      return Response.json(PRODUCT_CATALOG);
    }
    
    return Response.json(response.Item.data || PRODUCT_CATALOG);
  } catch (error) {
    console.error("GET Presets error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const data = await req.json();

    const command = new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: {
        PK: "PRESETS",
        SK: "LATEST",
        data,
        updatedAt: new Date().toISOString(),
        updatedBy: session.user.email
      }
    });

    await db.send(command);
    return Response.json({ success: true, data });
  } catch (error) {
    console.error("POST Presets error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
