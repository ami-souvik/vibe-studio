import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { UpdateCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { taskUpdateSchema } from "@/lib/validations";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;
    const body = await req.json();

    const result = taskUpdateSchema.safeParse(body);
    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const {
      status,
      parentPK,
      entityId,
      entityType,
      title,
      dueDate,
      taskType,
      subtasks,
      documents,
    } = result.data;

    const PK =
      parentPK ||
      (entityId && entityType
        ? entityType === "project"
          ? `PROJECT#${entityId}`
          : `LEAD#${entityId}`
        : null);

    if (!PK)
      return Response.json({ error: "entity context required for task update" }, { status: 400 });

    const updateParts = ["updatedAt = :now"];
    const attrValues: Record<string, unknown> = { ":now": new Date().toISOString() };
    const attrNames: Record<string, string> = {};

    if (status) {
      updateParts.push("#s = :status");
      attrValues[":status"] = status;
      attrNames["#s"] = "status";
    }
    if (title) {
      updateParts.push("title = :title");
      attrValues[":title"] = title;
    }
    if (dueDate) {
      updateParts.push("dueDate = :dueDate");
      attrValues[":dueDate"] = dueDate;
    }
    if (taskType) {
      updateParts.push("taskType = :taskType");
      attrValues[":taskType"] = taskType;
    }
    if (subtasks) {
      updateParts.push("subtasks = :subtasks");
      attrValues[":subtasks"] = subtasks;
    }
    if (documents) {
      updateParts.push("documents = :documents");
      attrValues[":documents"] = documents;
    }

    const command = new UpdateCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: { PK, SK: `TASK#${id}` },
      UpdateExpression: `SET ${updateParts.join(", ")}`,
      ExpressionAttributeValues: attrValues,
      ExpressionAttributeNames: Object.keys(attrNames).length > 0 ? attrNames : undefined,
      ReturnValues: "ALL_NEW",
    });

    const response = await db.send(command);

    const updatedTask = {
      ...response.Attributes,
      id: id,
    };

    if (documents) {
      console.log(`Persistent check: Saved ${documents.length} documents for Task ${id}`);
    }

    return Response.json(updatedTask);
  } catch (error) {
    console.error("PUT Task error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

// PATCH is used for simple status toggles from the UI (PUT handles full updates)
export const PATCH = PUT;

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return new Response("Unauthorized", { status: 401 });

    const resolvedParams = await params;
    const id = resolvedParams.id;
    const { searchParams } = new URL(req.url);
    const parentPK = searchParams.get("parentPK");

    if (!parentPK)
      return Response.json({ error: "parentPK is required for task delete" }, { status: 400 });

    const command = new DeleteCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: parentPK,
        SK: `TASK#${id}`,
      },
    });

    await db.send(command);
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("DELETE Task error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
