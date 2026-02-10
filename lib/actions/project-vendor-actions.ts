'use server'

import { db } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { revalidatePath } from "next/cache";

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'VibeStudioMVP';

export async function assignVendorToProject(projectId: string, vendorId: string, vendorName: string, type: string) {
  const timestamp = new Date().toISOString();
  
  try {
    // Create a ProjectVendor relationship item
    // PK: PROJECT#{projectId}
    // SK: VENDOR#{vendorId}
    // GSI1: VENDOR#{vendorId}
    // GSI1SK: PROJECT#{projectId}
    // This allows: 
    // 1. Get all vendors for a project (Query PK=PROJECT SK begins_with VENDOR)
    // 2. Get all projects for a vendor (Query GSI1 PK=VENDOR SK begins_with PROJECT)
    
    await db.send(new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        PK: `PROJECT#${projectId}`,
        SK: `VENDOR#${vendorId}`,
        GSI1PK: `VENDOR#${vendorId}`,
        GSI1SK: `PROJECT#${projectId}`,
        projectId,
        vendorId,
        vendorName,
        type,
        assignedAt: timestamp,
        entityType: 'PROJECT_VENDOR'
      }
    }));

    revalidatePath(`/projects/${projectId}`);
    return { success: true };
  } catch (error) {
    console.error("Failed to assign vendor:", error);
    return { success: false, error: "Failed to assign vendor" };
  }
}

export async function getProjectVendors(projectId: string) {
  try {
    const command = new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :skPrefix)",
      ExpressionAttributeValues: {
        ":pk": `PROJECT#${projectId}`,
        ":skPrefix": "VENDOR#"
      }
    });

    const response = await db.send(command);
    return response.Items || [];
  } catch (error) {
    console.error("Failed to fetch project vendors:", error);
    return [];
  }
}
