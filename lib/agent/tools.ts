import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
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

export const tools = {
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
      return {
        success: false,
        message: "Either projectId or leadId must be provided.",
      };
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
      message: `Quotation created with ${lineItems.length} line item(s). Total: Rs. ${total.toLocaleString("en-IN")}, Final: Rs. ${finalPrice.toLocaleString("en-IN")} (after Rs. ${discount} discount).`,
      data: newQuotation,
      entityType: "quotation",
      entityId: id,
    };
  },
};
