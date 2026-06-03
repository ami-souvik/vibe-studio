import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { GetCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { orgGsi1pk } from "@/lib/auth/tenant";
import crypto from "crypto";

export { toolDefinitions } from "./tool-schemas";

export interface ToolExecutionResponse {
  success: boolean;
  message: string;
  data?: unknown;
  entityType?: string;
  entityId?: string;
}

function taskGsi2pk(orgId: string) {
  return orgGsi1pk(orgId, "TASK");
}

export const tools = {
  // ── Quotation ────────────────────────────────────────────────────────────
  create_quotation: async (
    userId: string,
    args: {
      projectId?: string;
      leadId?: string;
      lineItems: {
        roomName: string;
        item: string;
        material?: string;
        details?: string;
        quantity: number;
        amount: number;
      }[];
      discount?: number;
      validUntil?: string;
    },
    orgId: string
  ): Promise<ToolExecutionResponse> => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const discount = args.discount ?? 0;
    const validUntil =
      args.validUntil ??
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];

    const lineItems = args.lineItems.map((li) => ({
      id: crypto.randomUUID(),
      roomName: li.roomName,
      item: li.item,
      ...(li.material && { material: li.material }),
      ...(li.details && { details: li.details }),
      size: "",
      quantity: li.quantity,
      amount: li.amount,
    }));

    const total = lineItems.reduce((sum, li) => sum + li.amount * li.quantity, 0);
    const finalPrice = total - discount;

    const parentId = args.projectId ?? args.leadId;
    const parentPrefix = args.projectId ? "PROJECT" : "LEAD";

    if (!parentId) {
      return { success: false, message: "Either projectId or leadId must be provided." };
    }

    const newQuotation = {
      PK: `${parentPrefix}#${parentId}`,
      SK: `QUOTATION#${id}`,
      GSI1PK: orgGsi1pk(orgId, "QUOTATION"),
      GSI1SK: id,
      id,
      orgId,
      ...(args.projectId && { projectId: args.projectId }),
      ...(args.leadId && { leadId: args.leadId }),
      version: 1,
      lineItems,
      total,
      discount,
      finalPrice,
      status: "draft",
      validUntil,
      createdAt: now,
      updatedAt: now,
    };
    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newQuotation }));
    return {
      success: true,
      message: `Quotation created with ${lineItems.length} line item(s). Total: ₹${total.toLocaleString("en-IN")}, Final: ₹${finalPrice.toLocaleString("en-IN")} (after ₹${discount} discount).`,
      data: newQuotation,
      entityType: "quotation",
      entityId: id,
    };
  },

  // ── Lead ─────────────────────────────────────────────────────────────────
  create_lead: async (
    userId: string,
    args: {
      name: string;
      phone: string;
      email?: string;
      source?: string;
      location?: string;
      property_type?: string;
      notes?: string;
    },
    orgId: string
  ): Promise<ToolExecutionResponse> => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dueDate = tomorrow.toISOString().split("T")[0];
    const taskId = crypto.randomUUID();

    const leadItem = {
      PK: `LEAD#${id}`,
      SK: `METADATA#${id}`,
      GSI1PK: orgGsi1pk(orgId, "LEAD"),
      GSI1SK: id,
      GSI2PK: `USER#${userId}`,
      GSI2SK: `LEAD#new`,
      id,
      orgId,
      name: args.name,
      phone: args.phone,
      email: args.email || "",
      source: args.source || "other",
      status: "new",
      location: args.location || "",
      property_type: args.property_type || "",
      notes: args.notes || "",
      lead_score: 0,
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
      dueDate,
      status: "open",
      assigned_to: userId,
      createdAt: now,
      updatedAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: leadItem }));
    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: taskItem }));

    return {
      success: true,
      message: `Lead created for ${args.name} (${args.phone}). A follow-up task has been scheduled for tomorrow.`,
      data: leadItem,
      entityType: "lead",
      entityId: id,
    };
  },

  // ── Task ─────────────────────────────────────────────────────────────────
  create_task: async (
    userId: string,
    args: {
      title: string;
      entityType: "lead" | "project";
      entityId: string;
      dueDate?: string;
      taskType?: string;
      notes?: string;
    },
    orgId: string
  ): Promise<ToolExecutionResponse> => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const dueDate = args.dueDate ?? new Date(Date.now() + 86400000).toISOString().split("T")[0];

    const PK = args.entityType === "project" ? `PROJECT#${args.entityId}` : `LEAD#${args.entityId}`;

    const taskItem = {
      PK,
      SK: `TASK#${id}`,
      GSI1PK: `USER#${userId}`,
      GSI1SK: `TASK#open#${dueDate}`,
      GSI2PK: taskGsi2pk(orgId),
      GSI2SK: `open#${dueDate}#${id}`,
      id,
      orgId,
      entityType: args.entityType,
      entityId: args.entityId,
      title: args.title,
      taskType: args.taskType || "Follow-up",
      dueDate,
      status: "open",
      assigned_to: userId,
      notes: args.notes || "",
      subtasks: [],
      createdAt: now,
      updatedAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: taskItem }));

    return {
      success: true,
      message: `Task "${args.title}" created for ${args.entityType} and due ${dueDate}.`,
      data: taskItem,
      entityType: "task",
      entityId: id,
    };
  },

  // ── Project Summary ───────────────────────────────────────────────────────
  fetch_project_summary: async (
    _userId: string,
    args: { projectId: string },
    orgId: string
  ): Promise<ToolExecutionResponse> => {
    try {
      const [projectRes, tasksRes, paymentsRes, quotationsRes] = await Promise.all([
        db.send(
          new GetCommand({
            TableName: DYNAMO_TABLE_NAME,
            Key: { PK: `PROJECT#${args.projectId}`, SK: `METADATA#${args.projectId}` },
          })
        ),
        db.send(
          new QueryCommand({
            TableName: DYNAMO_TABLE_NAME,
            KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
            FilterExpression: "orgId = :orgId",
            ExpressionAttributeValues: {
              ":pk": `PROJECT#${args.projectId}`,
              ":sk": "TASK#",
              ":orgId": orgId,
            },
            ProjectionExpression: "id, #s, dueDate, title",
            ExpressionAttributeNames: { "#s": "status" },
          })
        ),
        db.send(
          new QueryCommand({
            TableName: DYNAMO_TABLE_NAME,
            KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
            FilterExpression: "orgId = :orgId",
            ExpressionAttributeValues: {
              ":pk": `PROJECT#${args.projectId}`,
              ":sk": "PAYMENT#",
              ":orgId": orgId,
            },
            ProjectionExpression: "id, amount, #s, milestone",
            ExpressionAttributeNames: { "#s": "status" },
          })
        ),
        db.send(
          new QueryCommand({
            TableName: DYNAMO_TABLE_NAME,
            KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
            FilterExpression: "orgId = :orgId",
            ExpressionAttributeValues: {
              ":pk": `PROJECT#${args.projectId}`,
              ":sk": "QUOTATION#",
              ":orgId": orgId,
            },
            ProjectionExpression: "id, finalPrice, #s, version",
            ExpressionAttributeNames: { "#s": "status" },
          })
        ),
      ]);

      const project = projectRes.Item;
      if (!project || (project.orgId && project.orgId !== orgId)) {
        return { success: false, message: `Project ${args.projectId} not found.` };
      }

      const tasks = tasksRes.Items || [];
      const payments = paymentsRes.Items || [];
      const quotations = quotationsRes.Items || [];

      const openTasks = tasks.filter((t) => t.status === "open").length;
      const doneTasks = tasks.filter((t) => t.status === "done").length;
      const paidAmount = payments
        .filter((p) => p.status === "paid")
        .reduce((s, p) => s + ((p.amount as number) || 0), 0);
      const latestQuote = quotations.sort(
        (a, b) => ((b.version as number) || 0) - ((a.version as number) || 0)
      )[0];

      const summary = {
        name: project.name,
        status: project.status,
        tasks: { total: tasks.length, open: openTasks, done: doneTasks },
        payments: {
          total: payments.length,
          paidAmount,
          pendingAmount: payments
            .filter((p) => p.status === "pending")
            .reduce((s, p) => s + ((p.amount as number) || 0), 0),
        },
        latestQuotation: latestQuote
          ? {
              finalPrice: latestQuote.finalPrice,
              status: latestQuote.status,
              version: latestQuote.version,
            }
          : null,
      };

      return {
        success: true,
        message: `Project "${project.name}" is ${project.status}. Tasks: ${openTasks} open / ${doneTasks} done. Collected: ₹${paidAmount.toLocaleString("en-IN")}.${latestQuote ? ` Latest quote v${latestQuote.version}: ₹${(latestQuote.finalPrice as number)?.toLocaleString("en-IN")} (${latestQuote.status}).` : ""}`,
        data: summary,
        entityType: "project",
        entityId: args.projectId,
      };
    } catch (e) {
      console.error("fetch_project_summary error:", e);
      return { success: false, message: "Failed to fetch project summary." };
    }
  },
};
