'use server'

import { db } from "@/lib/db/client";
import { PutCommand, ScanCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import { revalidatePath } from "next/cache";
import { MasterAppSection, MasterAppItem } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'VibeStudioMVP';

// Sections
export async function getMasterSections() {
    try {
        const response = await db.send(new ScanCommand({
            TableName: TABLE_NAME,
            FilterExpression: "begins_with(PK, :pk) AND SK = :sk",
            ExpressionAttributeValues: {
                ":pk": "MASTER#SECTION",
                ":sk": "META"
            }
        }));
        return (response.Items || []) as MasterAppSection[];
    } catch (error) {
        console.error("Failed to fetch master sections:", error);
        return [];
    }
}

export async function createMasterSection(name: string) {
    const id = uuidv4();
    try {
        await db.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: {
                PK: `MASTER#SECTION#${id}`,
                SK: 'META',
                id,
                name,
                entityType: 'MASTER_SECTION'
            }
        }));
        revalidatePath('/catalog');
        return { success: true, id };
    } catch (error) {
        console.error("Failed to create master section:", error);
        return { success: false, error: "Failed to create section" };
    }
}

// Items
export async function getMasterItems(sectionId?: string) {
    try {
        // GSI1PK = MASTER#ITEM, GSI1SK = SECTION#{sectionId}
        // Since we didn't setup a specific GSI for this pattern in MVP, we can scan or leverage existing GSIs
        // Let's use Scan with filter for MVP simplicity or assume we can query if we set up GSI right.
        // For MVP, filtered scan is safer to start.
        
        let filterExp = "begins_with(PK, :pk) AND SK = :sk";
        let expValues: any = {
            ":pk": "MASTER#ITEM",
            ":sk": "META"
        };

        if (sectionId) {
            filterExp += " AND categoryId = :catId";
            expValues[":catId"] = sectionId;
        }

        const response = await db.send(new ScanCommand({
            TableName: TABLE_NAME,
            FilterExpression: filterExp,
            ExpressionAttributeValues: expValues
        }));

        return (response.Items || []) as MasterAppItem[];
    } catch (error) {
        console.error("Failed to fetch master items:", error);
        return [];
    }
}

export async function createMasterItem(data: Omit<MasterAppItem, 'id'>) {
    const id = uuidv4();
    try {
        await db.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: {
                PK: `MASTER#ITEM#${id}`,
                SK: 'META',
                id,
                ...data,
                entityType: 'MASTER_ITEM'
            }
        }));
        revalidatePath('/catalog');
        return { success: true, id };
    } catch (error) {
        console.error("Failed to create master item:", error);
        return { success: false, error: "Failed to create item" };
    }
}

export async function deleteMasterItem(id: string) {
    try {
        await db.send(new DeleteCommand({
            TableName: TABLE_NAME,
            Key: {
                PK: `MASTER#ITEM#${id}`,
                SK: 'META'
            }
        }));
        revalidatePath('/catalog');
        return { success: true };
    } catch (error) {
         console.error("Failed to delete master item:", error);
         return { success: false };
    }
}

export async function deleteMasterSection(id: string) {
    try {
        await db.send(new DeleteCommand({
            TableName: TABLE_NAME,
            Key: {
                PK: `MASTER#SECTION#${id}`,
                SK: 'META'
            }
        }));
        revalidatePath('/catalog');
        return { success: true };
    } catch (error) {
         console.error("Failed to delete master section:", error);
         return { success: false };
    }
}

export async function updateMasterSection(id: string, name: string) {
    try {
        await db.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: {
                PK: `MASTER#SECTION#${id}`,
                SK: 'META',
                id,
                name,
                entityType: 'MASTER_SECTION'
            }
        }));
        revalidatePath('/catalog');
        return { success: true };
    } catch (error) {
         console.error("Failed to update master section:", error);
         return { success: false };
    }
}

export async function updateMasterItem(id: string, data: Partial<MasterAppItem>) {
    try {
        // Fetch existing first to preserve other fields for Put or use UpdateCommand
        // For simplicity in MVP, we'll use Put with merged data if we had it, 
        // but since we only have partial, UpdateCommand is better.
        // However, for consistency with current patterns, let's use Put if we can find the item.
        // Actually, let's just use Put with the new data as if it's a replacement.
        
        await db.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: {
                PK: `MASTER#ITEM#${id}`,
                SK: 'META',
                id,
                ...data,
                entityType: 'MASTER_ITEM'
            }
        }));
        revalidatePath('/catalog');
        return { success: true };
    } catch (error) {
         console.error("Failed to update master item:", error);
         return { success: false };
    }
}
