import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import { toolDefinitions } from "@/lib/agent/tool-schemas";

const ALL_TOOL_NAMES = toolDefinitions.map((t) => t.name);

export async function GET() {
  try {
    const { session } = await getSessionWithOrg();
    if (!session.user?.email) return new Response("Unauthorized", { status: 401 });

    const userEmail = session.user.email;

    const response = await db.send(
      new GetCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: { PK: `USER#${userEmail}`, SK: "TOOL_PREFS" },
      })
    );

    // Default: all tools enabled
    const enabledTools: string[] = response.Item?.enabledTools ?? ALL_TOOL_NAMES;

    return Response.json({ enabledTools });
  } catch (error) {
    console.error("Tool prefs GET error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { session } = await getSessionWithOrg();
    if (!session.user?.email) return new Response("Unauthorized", { status: 401 });

    const userEmail = session.user.email;
    const { enabledTools } = await req.json();

    if (!Array.isArray(enabledTools)) {
      return new Response("enabledTools must be an array", { status: 400 });
    }

    // Only allow valid tool names
    const validated = enabledTools.filter((t) => ALL_TOOL_NAMES.includes(t));

    await db.send(
      new PutCommand({
        TableName: DYNAMO_TABLE_NAME,
        Item: {
          PK: `USER#${userEmail}`,
          SK: "TOOL_PREFS",
          enabledTools: validated,
          updatedAt: new Date().toISOString(),
        },
      })
    );

    return Response.json({ enabledTools: validated });
  } catch (error) {
    console.error("Tool prefs PUT error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
