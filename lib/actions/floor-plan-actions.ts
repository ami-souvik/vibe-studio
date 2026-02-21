'use server'

import { db } from "@/lib/db/client";
import { PutCommand, QueryCommand, GetCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { revalidatePath } from "next/cache";
import { v4 as uuidv4 } from 'uuid';
import { FloorPlan } from "@/lib/types/index";

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'VibeStudioMVP';

export async function saveFloorPlan(data: { 
    id?: string, 
    projectId: string, 
    name: string, 
    data: FloorPlan['data'], 
    totalArea: number 
}) {
    const floorPlanId = data.id || uuidv4();
    const timestamp = new Date().toISOString();
    
    try {
        const item = {
            PK: `PROJECT#${data.projectId}`,
            SK: `FLOORPLAN#${floorPlanId}`,
            id: floorPlanId,
            projectId: data.projectId,
            name: data.name,
            data: data.data,
            totalArea: data.totalArea,
            createdAt: timestamp,
            updatedAt: timestamp,
            entityType: 'FLOOR_PLAN'
        };

        await db.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: item,
        }));

        revalidatePath(`/projects/${data.projectId}`);
        revalidatePath('/floor-plan');
        return { success: true, floorPlanId };
    } catch (error) {
        console.error("Failed to save floor plan:", error);
        return { success: false, error: "Failed to save floor plan" };
    }
}

export async function getProjectFloorPlans(projectId: string) {
    try {
        const command = new QueryCommand({
            TableName: TABLE_NAME,
            KeyConditionExpression: "PK = :pk AND begins_with(SK, :skPrefix)",
            ExpressionAttributeValues: {
                ":pk": `PROJECT#${projectId}`,
                ":skPrefix": "FLOORPLAN#"
            },
            ScanIndexForward: false
        });

        const response = await db.send(command);
        return (response.Items || []) as FloorPlan[];
    } catch (error) {
        console.error("Failed to fetch project floor plans:", error);
        return [];
    }
}

export async function getFloorPlanById(projectId: string, floorPlanId: string) {
    try {
        const response = await db.send(new GetCommand({
            TableName: TABLE_NAME,
            Key: {
                PK: `PROJECT#${projectId}`,
                SK: `FLOORPLAN#${floorPlanId}`
            }
        }));
        return response.Item as FloorPlan | undefined;
    } catch (error) {
        console.error("Failed to fetch floor plan:", error);
        return undefined;
    }
}

export async function deleteFloorPlan(projectId: string, floorPlanId: string) {
    try {
        await db.send(new DeleteCommand({
            TableName: TABLE_NAME,
            Key: {
                PK: `PROJECT#${projectId}`,
                SK: `FLOORPLAN#${floorPlanId}`
            }
        }));
        revalidatePath(`/projects/${projectId}`);
        revalidatePath('/floor-plan');
        return { success: true };
    } catch (error) {
        console.error("Failed to delete floor plan:", error);
        return { success: false, error: "Failed to delete floor plan" };
    }
}
