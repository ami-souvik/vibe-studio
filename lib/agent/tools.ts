import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import crypto from "crypto";

export { toolDefinitions } from "./tool-schemas";

export interface ToolExecutionResponse {
  success: boolean;
  message: string;
  data?: unknown;
  entityType?: string;
  entityId?: string;
}

export const tools = {
  add_lead: async (
    userId: string,
    args: {
      name: string;
      phone: string;
      email?: string;
      source: string;
      property_type?: "flat" | "house" | "office";
      bhk?: string | number;
      location?: string;
      notes?: string;
    }
  ): Promise<ToolExecutionResponse> => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const leadItem = {
      PK: `LEAD#${id}`,
      SK: `METADATA#${id}`,
      GSI1PK: `LEAD`,
      GSI1SK: `${id}`,
      GSI2PK: `USER#${userId}`,
      GSI2SK: `LEAD#new`,
      id,
      name: args.name,
      phone: args.phone,
      ...(args.email && { email: args.email }),
      source: args.source,
      status: "new",
      lead_score: 0,
      ...(args.property_type && { property_type: args.property_type }),
      ...(args.bhk !== undefined && { bhk: args.bhk }),
      ...(args.location && { location: args.location }),
      ...(args.notes && { notes: args.notes }),
      createdAt: now,
      updatedAt: now,
    };
    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: leadItem }));
    return {
      success: true,
      message: `Lead '${args.name}' has been successfully added.`,
      data: leadItem,
      entityType: "lead",
      entityId: id,
    };
  },

  start_site_visit: async (
    userId: string,
    args: {
      leadId: string;
      location: string;
      propertyType?: "flat" | "house";
      bhk?: number;
      area?: number;
      style?: string;
      timeline?: string;
      notes?: string;
    }
  ): Promise<ToolExecutionResponse> => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const newVisit = {
      PK: `LEAD#${args.leadId}`,
      SK: `SITEVISIT#${id}`,
      GSI1PK: `SITEVISIT`,
      GSI1SK: id,
      id,
      leadId: args.leadId,
      propertyInfo: {
        location: args.location,
        type: args.propertyType ?? "flat",
        bhk: args.bhk ?? 2,
        area: args.area ?? 0,
      },
      measurements: [
        {
          room: "Living Room",
          dimensions: "",
          unit: "ft-in",
          category: "Room",
          requirements: { options: [], notes: "" },
        },
        {
          room: "Kitchen",
          dimensions: "",
          unit: "ft-in",
          category: "Kitchen",
          requirements: { options: [], notes: "" },
        },
        {
          room: "Master Bedroom",
          dimensions: "",
          unit: "ft-in",
          category: "Room",
          requirements: { options: [], notes: "" },
        },
      ],
      media: [],
      preferences: {
        style: args.style ?? "",
        colors: [],
        materials: [],
      },
      timeline: args.timeline ?? "TBD",
      notes: args.notes ?? "",
      status: "draft",
      createdAt: now,
      updatedAt: now,
    };
    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newVisit }));
    return {
      success: true,
      message: `Site visit for '${args.location}' initialized successfully.`,
      data: newVisit,
      entityType: "site-visit",
      entityId: id,
    };
  },

  add_follow_up: async (
    userId: string,
    args: { leadId: string; summary: string; nextStep: string; followUpDate?: string }
  ): Promise<ToolExecutionResponse> => {
    const now = new Date().toISOString();
    const timestamp = Date.now();
    const id = crypto.randomUUID();
    const callLogItem = {
      PK: `LEAD#${args.leadId}`,
      SK: `CALL#${timestamp}`,
      id,
      leadId: args.leadId,
      summary: args.summary,
      next_step: args.nextStep,
      follow_up_date: args.followUpDate || "",
      date: now,
    };
    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: callLogItem }));

    await db.send(
      new UpdateCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: { PK: `LEAD#${args.leadId}`, SK: `METADATA#${args.leadId}` },
        UpdateExpression: "SET last_contacted_at = :now, next_follow_up = :followup",
        ExpressionAttributeValues: { ":now": now, ":followup": args.followUpDate || "" },
      })
    );

    return {
      success: true,
      message: `Follow-up recorded: ${args.summary}`,
      data: callLogItem,
      entityType: "lead",
      entityId: args.leadId,
    };
  },

  add_next_action: async (
    userId: string,
    args: { entityId: string; entityType: "lead" | "project"; title: string; dueDate: string }
  ): Promise<ToolExecutionResponse> => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const PK = args.entityType === "project" ? `PROJECT#${args.entityId}` : `LEAD#${args.entityId}`;
    const newTask = {
      PK,
      SK: `TASK#${id}`,
      GSI1PK: `USER#${userId}`,
      GSI1SK: `TASK#open#${args.dueDate}`,
      id,
      entityId: args.entityId,
      entityType: args.entityType,
      title: args.title,
      dueDate: args.dueDate,
      status: "open",
      assigned_to: userId,
      createdAt: now,
      updatedAt: now,
    };
    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newTask }));
    return {
      success: true,
      message: `Action '${args.title}' added (Due: ${args.dueDate})`,
      data: newTask,
      entityType: args.entityType,
      entityId: args.entityId,
    };
  },

  convert_lead: async (
    userId: string,
    args: { leadId: string; projectName: string }
  ): Promise<ToolExecutionResponse> => {
    const projectId = crypto.randomUUID();
    const now = new Date().toISOString();

    const projectItem = {
      PK: `PROJECT#${projectId}`,
      SK: `METADATA#${projectId}`,
      GSI1PK: `PROJECT`,
      GSI1SK: `${projectId}`,
      GSI2PK: `USER#${userId}`,
      GSI2SK: `PROJECT#planning`,
      id: projectId,
      name: args.projectName,
      leadId: args.leadId,
      status: "planning",
      createdAt: now,
      updatedAt: now,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: projectItem }));

    await db.send(
      new UpdateCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: { PK: `LEAD#${args.leadId}`, SK: `METADATA#${args.leadId}` },
        UpdateExpression: "SET #st = :converted",
        ExpressionAttributeNames: { "#st": "status" },
        ExpressionAttributeValues: { ":converted": "converted" },
      })
    );

    return {
      success: true,
      message: `Lead converted to project: ${args.projectName}`,
      data: projectItem,
      entityType: "project",
      entityId: projectId,
    };
  },

  record_payment: async (
    userId: string,
    args: { projectId: string; amount: number; milestone: string }
  ): Promise<ToolExecutionResponse> => {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const newPayment = {
      PK: `PROJECT#${args.projectId}`,
      SK: `PAYMENT#${id}`,
      GSI1PK: `PAYMENT`,
      GSI1SK: id,
      id,
      ...args,
      status: "paid",
      recordedAt: now,
      createdAt: now,
      updatedAt: now,
    };
    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newPayment }));
    return {
      success: true,
      message: `Payment of ${args.amount} for milestone '${args.milestone}' recorded.`,
      data: newPayment,
      entityType: "project",
      entityId: args.projectId,
    };
  },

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
    }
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
      return {
        success: false,
        message: "Either projectId or leadId must be provided.",
      };
    }

    const newQuotation = {
      PK: `${parentPrefix}#${parentId}`,
      SK: `QUOTATION#${id}`,
      GSI1PK: `QUOTATION`,
      GSI1SK: id,
      id,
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
      message: `Quotation created with ${lineItems.length} line item(s). Total: Rs. ${total.toLocaleString("en-IN")}, Final: Rs. ${finalPrice.toLocaleString("en-IN")} (after Rs. ${discount} discount).`,
      data: newQuotation,
      entityType: "quotation",
      entityId: id,
    };
  },
};
