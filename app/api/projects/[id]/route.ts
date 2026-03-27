import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { GetCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;

    const command = new GetCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: `PROJECT#${id}`,
        SK: `METADATA#${id}`,
      },
    });

    const response = await db.send(command);

    if (!response.Item) return new Response("Not Found", { status: 404 });

    return Response.json(response.Item);
  } catch (error) {
    console.error("GET Project error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;

    const command = new DeleteCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: `PROJECT#${id}`,
        SK: `METADATA#${id}`,
      },
    });

    await db.send(command);
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("DELETE Project error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
