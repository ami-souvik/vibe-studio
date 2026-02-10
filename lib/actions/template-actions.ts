'use server'

import { db } from "@/lib/db/client";
import { PutCommand, QueryCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { revalidatePath } from "next/cache";
import { TemplateConfig } from "@/lib/types";

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'VibeStudioMVP';
const TEMPLATE_PK = 'CONFIG#TEMPLATE';
const TEMPLATE_SK = 'GLOBAL';

export async function getTemplateConfig() {
    try {
        const response = await db.send(new GetCommand({
            TableName: TABLE_NAME,
            Key: {
                PK: TEMPLATE_PK,
                SK: TEMPLATE_SK
            }
        }));
        return response.Item as TemplateConfig | undefined;
    } catch (error) {
        console.error("Failed to fetch template config:", error);
        return undefined;
    }
}

export async function saveTemplateConfig(data: Omit<TemplateConfig, 'id'>) {
    try {
        await db.send(new PutCommand({
            TableName: TABLE_NAME,
            Item: {
                PK: TEMPLATE_PK,
                SK: TEMPLATE_SK,
                id: 'GLOBAL',
                ...data,
                updatedAt: new Date().toISOString(),
                entityType: 'TEMPLATE_CONFIG'
            }
        }));
        revalidatePath('/settings/templates');
        return { success: true };
    } catch (error) {
        console.error("Failed to save template config:", error);
        return { success: false, error: "Failed to save configuration" };
    }
}
