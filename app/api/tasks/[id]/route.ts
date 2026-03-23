import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { UpdateCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;
    const body = await req.json();
    const { status, parentPK } = body;

    if (!parentPK) return Response.json({ error: "parentPK is required for task update" }, { status: 400 });

    const command = new UpdateCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: parentPK,
        SK: `TASK#${id}`,
      },
      UpdateExpression: "SET #s = :status, updatedAt = :now",
      ExpressionAttributeValues: {
        ":status": status,
        ":now": new Date().toISOString(),
      },
      ExpressionAttributeNames: {
        "#s": "status",
      },
      ReturnValues: "ALL_NEW",
    });

    const response = await db.send(command);
    return Response.json(response.Attributes);
  } catch (error) {
    console.error("PATCH Task error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
