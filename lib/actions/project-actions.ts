'use server'

import { db } from "@/lib/db/client";
import { CreateProjectSchema } from "@/lib/validations/index";
import { PutCommand, QueryCommand, ScanCommand, TransactWriteCommand } from "@aws-sdk/lib-dynamodb";
import { revalidatePath } from "next/cache";
import { v4 as uuidv4 } from 'uuid';
import { Project, ProjectStatus } from "@/lib/types/index";

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'VibeStudioMVP';

export async function createProjectFromLead(data: { leadId: string, name: string, clientName: string, budget: number }) {
  // Validate basic fields
  const validated = CreateProjectSchema.safeParse(data);

  if (!validated.success) {
    return { success: false, error: validated.error.flatten().fieldErrors };
  }

  const { leadId, name, clientName, budget } = validated.data;
  const projectId = uuidv4();
  const timestamp = new Date().toISOString();
  const status: ProjectStatus = 'LEAD'; // Initial status

  try {
    // Transaction: 
    // 1. Create Project Item
    // 2. Update Lead Status to CONVERTED
    // 3. Create a reference item for querying by Lead (optional but good practice)
    
    await db.send(new TransactWriteCommand({
      TransactItems: [
        {
          Put: {
            TableName: TABLE_NAME,
            Item: {
              PK: `PROJECT#${projectId}`,
              SK: 'META',
              GSI1PK: `STATUS#${status}`,
              GSI1SK: `CREATED#${timestamp}`,
              id: projectId,
              leadId,
              name,
              clientName,
              budget,
              status,
              createdAt: timestamp,
              updatedAt: timestamp,
              entityType: 'PROJECT'
            }
          }
        },
        {
          Update: {
            TableName: TABLE_NAME,
            Key: {
              PK: `LEAD#${leadId}`,
              SK: 'META'
            },
            UpdateExpression: "SET #status = :status, GSI1PK = :gsi1pk, updatedAt = :updatedAt",
            ExpressionAttributeNames: {
              "#status": "status"
            },
            ExpressionAttributeValues: {
              ":status": "CONVERTED",
              ":gsi1pk": "STATUS#CONVERTED",
              ":updatedAt": timestamp
            }
          }
        }
      ]
    }));

    revalidatePath('/projects');
    revalidatePath('/leads');
    return { success: true, projectId };
  } catch (error) {
    console.error("Failed to convert lead to project:", error);
    return { success: false, error: "Failed to create project from lead" };
  }
}

export async function getProjects() {
  try {
    // Similar to leads, using Scan for MVP simplicity to list all projects.
    const command = new ScanCommand({
      TableName: TABLE_NAME,
      FilterExpression: "begins_with(PK, :pkPrefix) AND SK = :skMeta",
      ExpressionAttributeValues: {
        ":pkPrefix": "PROJECT#",
        ":skMeta": "META"
      }
    });

    const response = await db.send(command);
    const projects = (response.Items || []) as Project[];
    return projects.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  } catch (error) {
    console.error("Failed to fetch projects:", error);
    return [];
  }
}

export async function getProjectById(projectId: string) {
  try {
    const command = new QueryCommand({
      TableName: TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND SK = :sk",
      ExpressionAttributeValues: {
        ":pk": `PROJECT#${projectId}`,
        ":sk": "META"
      }
    });

    const response = await db.send(command);
    return response.Items?.[0] as Project | undefined;
  } catch (error) {
    console.error("Failed to fetch project:", error);
    return undefined;
  }
}

export async function deleteProject(projectId: string) {
  try {
    // Note: In a real app, we should also delete nested items like Quotations, Vendors associations etc.
    // For MVP we just delete the Project META item.
    const { DeleteCommand } = await import("@aws-sdk/lib-dynamodb");
    await db.send(new DeleteCommand({
      TableName: TABLE_NAME,
      Key: {
        PK: `PROJECT#${projectId}`,
        SK: "META"
      }
    }));
    revalidatePath('/projects');
    return { success: true };
  } catch (error) {
    console.error("Failed to delete project:", error);
    return { success: false, error: "Failed to delete project" };
  }
}
