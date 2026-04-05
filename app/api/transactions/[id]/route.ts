import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const { id } = await params;

    await db.send(
      new DeleteCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: {
          PK: `TRANSACTION#${id}`,
          SK: `METADATA#${id}`,
        },
      })
    );

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("DELETE Transaction error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
