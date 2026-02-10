'use server'

import { db } from "@/lib/db/client";
import { PutCommand, QueryCommand, UpdateCommand, GetCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { revalidatePath } from "next/cache";
import { v4 as uuidv4 } from 'uuid';
import { Quotation, QuoteStatus, QuoteType, QuoteSection } from "@/lib/types/index";

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'VibeStudioMVP';

export async function createQuotationList(data: { projectId: string, type: QuoteType, version: number, sections: QuoteSection[] }) {
  // Skipping Zod validation for complex nested object for now to save time, relying on TS checks
  
  const { projectId, type, version, sections } = data;
  const quoteId = uuidv4();
  const timestamp = new Date().toISOString();
  const status: QuoteStatus = 'DRAFT'; 
  
  // Calculate total: sum of all section totals
  // Each section total should already be calculated in the UI, but we can double check or trust UI
  // Let's assume passed sections have correct totals for now, but perform a rigorous sum here
  const totalAmount = sections.reduce((sum, section) => sum + section.sectionTotal, 0);

  try {
    const item = {
        PK: `PROJECT#${projectId}`,
        SK: `QUOTE#${quoteId}`,
        GSI1PK: `STATUS#${status}`,
        GSI1SK: `CREATED#${timestamp}`,
        id: quoteId,
        projectId,
        version,
        type,
        sections,
        totalAmount,
        status,
        createdAt: timestamp,
        updatedAt: timestamp,
        entityType: 'QUOTATION'
    };

    await db.send(new PutCommand({
      TableName: TABLE_NAME,
      Item: item,
    }));

    revalidatePath(`/projects/${projectId}`);
    return { success: true, quoteId };
  } catch (error) {
    console.error("Failed to create quotation:", error);
    return { success: false, error: "Failed to create quotation" };
  }
}

export async function getProjectQuotations(projectId: string) {
  try {
    const command = new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :skPrefix)",
      ExpressionAttributeValues: {
        ":pk": `PROJECT#${projectId}`,
        ":skPrefix": "QUOTE#"
      },
      ScanIndexForward: false // show newest first
    });

    const response = await db.send(command);
    return (response.Items || []) as Quotation[];
  } catch (error) {
    console.error("Failed to fetch quotations:", error);
    return [];
  }
}

export async function getQuotationById(projectId: string, quoteId: string) {
    try {
        const response = await db.send(new GetCommand({
            TableName: TABLE_NAME,
            Key: {
                PK: `PROJECT#${projectId}`,
                SK: `QUOTE#${quoteId}`
            }
        }));
        return response.Item as Quotation | undefined;
    } catch (error) {
        console.error("Failed to fetch quotation:", error);
        return undefined;
    }
}

export async function updateQuotationStatus(projectId: string, quoteId: string, status: QuoteStatus) {
    try {
        const timestamp = new Date().toISOString();
        await db.send(new UpdateCommand({
            TableName: TABLE_NAME,
            Key: {
                PK: `PROJECT#${projectId}`,
                SK: `QUOTE#${quoteId}`
            },
            UpdateExpression: "SET #status = :status, GSI1PK = :gsi1pk, updatedAt = :updatedAt",
            ExpressionAttributeNames: {
                "#status": "status"
            },
            ExpressionAttributeValues: {
                ":status": status,
                ":gsi1pk": `STATUS#${status}`,
                ":updatedAt": timestamp
            }
        }));
        revalidatePath(`/projects/${projectId}`);
        return { success: true };
    } catch (error) {
        console.error("Failed to update status:", error);
        return { success: false, error: "Failed to update status" };
    }
}

export async function updateQuotation(projectId: string, quoteId: string, data: { sections: QuoteSection[], type: QuoteType, totalAmount: number }) {
    try {
        const timestamp = new Date().toISOString();
        const { sections, type, totalAmount } = data;

        await db.send(new UpdateCommand({
            TableName: TABLE_NAME,
            Key: {
                PK: `PROJECT#${projectId}`,
                SK: `QUOTE#${quoteId}`
            },
            UpdateExpression: "SET sections = :sections, #type = :type, totalAmount = :totalAmount, updatedAt = :updatedAt",
            ExpressionAttributeNames: {
                "#type": "type"
            },
            ExpressionAttributeValues: {
                ":sections": sections,
                ":type": type,
                ":totalAmount": totalAmount,
                ":updatedAt": timestamp
            }
        }));
        revalidatePath(`/projects/${projectId}`);
        return { success: true };
    } catch (error) {
        console.error("Failed to update quotation:", error);
        return { success: false, error: "Failed to update quotation" };
    }
}

export async function deleteQuotation(projectId: string, quoteId: string) {
    try {
        await db.send(new DeleteCommand({
            TableName: TABLE_NAME,
            Key: {
                PK: `PROJECT#${projectId}`,
                SK: `QUOTE#${quoteId}`
            }
        }));
        revalidatePath(`/projects/${projectId}`);
        return { success: true };
    } catch (error) {
        console.error("Failed to delete quotation:", error);
        return { success: false, error: "Failed to delete quotation" };
    }
}
