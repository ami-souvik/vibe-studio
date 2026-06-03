import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { leadSchema } from "@/lib/validations";
import { getSessionWithOrg, orgGsi1pk } from "@/lib/auth/tenant";
import crypto from "crypto";

function taskGsi2pk(orgId: string) {
  return orgGsi1pk(orgId, "TASK");
}

export async function GET(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
    void session;

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status");
    const sourceFilter = searchParams.get("source");
    const searchQuery = searchParams.get("search");

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk",
      ExpressionAttributeValues: {
        ":pk": orgGsi1pk(orgId, "LEAD"),
      },
    });

    const response = await db.send(command);
    let items: Record<string, unknown>[] = (response.Items || []).map((item) => ({
      ...item,
      id: item.id || (item.PK as string)?.split("#")[1],
    }));

    if (statusFilter) items = items.filter((item) => item.status === statusFilter);
    if (sourceFilter) items = items.filter((item) => item.source === sourceFilter);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (item) =>
          ((item.name as string) || "").toLowerCase().includes(q) ||
          ((item.phone as string) || "").toLowerCase().includes(q)
      );
    }

    return Response.json(items);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Leads error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
    const userId = session.user.id;

    const body = await req.json();
    const result = leadSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    // Auto-create follow-up task due tomorrow
    const taskId = crypto.randomUUID();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dueDate = tomorrow.toISOString().split("T")[0];

    const leadItem = {
      PK: `LEAD#${id}`,
      SK: `METADATA#${id}`,
      GSI1PK: orgGsi1pk(orgId, "LEAD"),
      GSI1SK: `${id}`,
      GSI2PK: `USER#${userId}`,
      GSI2SK: `LEAD#${data.status}`,
      id,
      orgId,
      ...data,
      lead_score: data.lead_score || 0,
      createdAt: now,
      updatedAt: now,
    };

    const taskItem = {
      PK: `LEAD#${id}`,
      SK: `TASK#${taskId}`,
      GSI1PK: `USER#${userId}`,
      GSI1SK: `TASK#open#${dueDate}`,
      GSI2PK: taskGsi2pk(orgId),
      GSI2SK: `open#${dueDate}#${taskId}`,
      id: taskId,
      orgId,
      entityType: "lead",
      entityId: id,
      title: "Initial contact",
      dueDate: dueDate,
      status: "open",
      assigned_to: userId,
      createdAt: now,
      updatedAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: leadItem }));
    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: taskItem }));

    return Response.json(leadItem);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Lead error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
