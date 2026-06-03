import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { projectSchema } from "@/lib/validations";
import { getSessionWithOrg, orgGsi1pk } from "@/lib/auth/tenant";
import crypto from "crypto";

function taskGsi2pk(orgId: string) {
  return orgGsi1pk(orgId, "TASK");
}

export async function GET() {
  try {
    const { session, orgId } = await getSessionWithOrg();
    const userId = session.user.id;

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI2",
      KeyConditionExpression: "GSI2PK = :pk AND begins_with(GSI2SK, :sk)",
      FilterExpression: "orgId = :orgId",
      ExpressionAttributeValues: {
        ":pk": `USER#${userId}`,
        ":sk": "PROJECT#",
        ":orgId": orgId,
      },
    });

    const response = await db.send(command);
    return Response.json(response.Items || []);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("GET Projects error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
    const userId = session.user.id;

    const body = await req.json();
    const result = projectSchema.safeParse(body);

    if (!result.success) {
      return Response.json({ error: result.error.issues }, { status: 400 });
    }

    const data = result.data;
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const supervisor = data.supervisorId === "current-user" ? userId : data.supervisorId || userId;

    const newProject = {
      PK: `PROJECT#${id}`,
      SK: `METADATA#${id}`,
      GSI1PK: orgGsi1pk(orgId, "PROJECT"),
      GSI1SK: `${data.status}#${now}`,
      GSI2PK: `USER#${supervisor}`,
      GSI2SK: `PROJECT#${data.status}`,
      id,
      orgId,
      supervisorId: supervisor,
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newProject }));

    // Automated Task Generation from Site Visit requirements
    if (data.siteVisitId) {
      const siteVisitQuery = new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk AND GSI1SK = :sk",
        ExpressionAttributeValues: {
          ":pk": orgGsi1pk(orgId, "SITEVISIT"),
          ":sk": data.siteVisitId,
        },
      });
      const siteVisitRes = await db.send(siteVisitQuery);
      const siteVisit = siteVisitRes.Items?.[0];

      if (siteVisit) {
        if (siteVisit.measurements && Array.isArray(siteVisit.measurements)) {
          for (const m of siteVisit.measurements) {
            const roomReq = m.requirements;
            if (!roomReq || (!roomReq.options?.length && !roomReq.notes)) continue;

            const taskId = crypto.randomUUID();
            const taskDueDate = new Date();
            taskDueDate.setDate(taskDueDate.getDate() + 14);

            const newTask = {
              PK: `PROJECT#${id}`,
              SK: `TASK#${taskId}`,
              GSI1PK: `USER#${supervisor}`,
              GSI1SK: `TASK#open#${taskDueDate.toISOString()}`,
              GSI2PK: taskGsi2pk(orgId),
              GSI2SK: `open#${taskDueDate.toISOString()}#${taskId}`,
              id: taskId,
              orgId,
              entityType: "project",
              entityId: id,
              title: `Execution: ${m.room} (${m.category})`,
              status: "open",
              dueDate: taskDueDate.toISOString(),
              assigned_to: supervisor,
              taskType: "Design",
              subtasks: (roomReq.options || []).map((opt: string) => ({
                id: crypto.randomUUID(),
                title: opt,
                status: "open",
              })),
              notes: roomReq.notes,
              createdAt: now,
              updatedAt: now,
            };

            await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newTask }));
          }
        }

        // Link project back to site visit
        await db.send(
          new UpdateCommand({
            TableName: DYNAMO_TABLE_NAME,
            Key: { PK: siteVisit.PK, SK: siteVisit.SK },
            UpdateExpression: "SET projectId = :pid, updatedAt = :now",
            ExpressionAttributeValues: { ":pid": id, ":now": now },
          })
        );
      }
    }

    // Mark lead as converted and store forward projectId link
    if (data.leadId) {
      await db.send(
        new UpdateCommand({
          TableName: DYNAMO_TABLE_NAME,
          Key: { PK: `LEAD#${data.leadId}`, SK: `METADATA#${data.leadId}` },
          UpdateExpression: "SET #s = :status, projectId = :pid, updatedAt = :now",
          ExpressionAttributeNames: { "#s": "status" },
          ExpressionAttributeValues: { ":status": "converted", ":pid": id, ":now": now },
        })
      );
    }

    return Response.json(newProject);
  } catch (error) {
    if (error instanceof Response) return error;
    console.error("POST Project error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
