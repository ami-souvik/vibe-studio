'use server'

import { CreateLeadSchema, UpdateLeadStatusSchema } from "@/lib/validations/index";
import { db } from "@/lib/db/client";
import { PutCommand, QueryCommand, ScanCommand, UpdateCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { revalidatePath } from "next/cache";
import { v4 as uuidv4 } from 'uuid';
import { Lead, LeadStatus } from "@/lib/types/index";

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'VibeStudioMVP';

export async function createLead(formData: FormData) {
  const rawData = Object.fromEntries(formData.entries());
  
  // Handle empty optional fields
  if (!rawData.budgetRange) delete rawData.budgetRange;
  if (!rawData.propertyType) delete rawData.propertyType;

  const validated = CreateLeadSchema.safeParse(rawData);

  if (!validated.success) {
    return { success: false, error: validated.error.flatten().fieldErrors };
  }

  const id = uuidv4();
  const timestamp = new Date().toISOString();
  // Using status default NEW
  const status: LeadStatus = 'NEW';

  try {
    const item = {
      PK: `LEAD#${id}`,
      SK: 'META',
      GSI1PK: `STATUS#${status}`,
      GSI1SK: `CREATED#${timestamp}`,
      id,
      ...validated.data,
      status,
      createdAt: timestamp,
      updatedAt: timestamp,
      entityType: 'LEAD' // flexible GSI hook
    };

    await db.send(new PutCommand({
      TableName: TABLE_NAME,
      Item: item,
    }));

    revalidatePath('/leads');
    return { success: true };
  } catch (error) {
    console.error("Failed to create lead:", error);
    return { success: false, error: "Failed to create lead in database" };
  }
}

export async function getLeads() {
  try {
    // For MVP, if we have limited data, Scan or Query by GSI2 (if used for all leads) is fine.
    // Ideally use GSI1 for filtering by status or default view (e.g. 'NEW').
    // Here we will scan all items where PK begins with LEAD# for simplicity in listing ALL.
    // Or better, query by status if we want status tabs. 
    // Let's implement a Scan for MVP simplicity to show everything at once.
    // Note: In production, we should avoid Scan.
    
    // Using filtered Scan for now since we don't have a "ALL_LEADS" GSI partition.
    const command = new ScanCommand({
      TableName: TABLE_NAME,
      FilterExpression: "begins_with(PK, :pkPrefix) AND SK = :skMeta",
      ExpressionAttributeValues: {
        ":pkPrefix": "LEAD#",
        ":skMeta": "META"
      }
    });

    const response = await db.send(command);
    
    // Sort manually by createdAt/updatedAt DESC since Scan doesn't order.
    const leads = (response.Items || []) as Lead[];
    return leads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  } catch (error) {
    console.error("Failed to fetch leads:", error);
    return [];
  }
}

export async function updateLeadStatus(id: string, newStatus: LeadStatus) {
  try {
    const timestamp = new Date().toISOString();
    
    await db.send(new UpdateCommand({
      TableName: TABLE_NAME,
      Key: {
        PK: `LEAD#${id}`,
        SK: 'META'
      },
      UpdateExpression: "SET #status = :status, GSI1PK = :gsi1pk, updatedAt = :updatedAt",
      ExpressionAttributeNames: {
        "#status": "status"
      },
      ExpressionAttributeValues: {
        ":status": newStatus,
        ":gsi1pk": `STATUS#${newStatus}`,
        ":updatedAt": timestamp
      }
    }));

    revalidatePath('/leads');
    return { success: true };
  } catch (error) {
    console.error("Failed to update status:", error);
    return { success: false, error: "Database update failed" };
  }
}

export async function deleteLead(id: string) {
  try {
    await db.send(new DeleteCommand({
      TableName: TABLE_NAME,
      Key: {
        PK: `LEAD#${id}`,
        SK: 'META'
      }
    }));

    revalidatePath('/leads');
    return { success: true };
  } catch (error) {
    console.error("Failed to delete lead:", error);
    return { success: false, error: "Database delete failed" };
  }
}
