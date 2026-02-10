'use server'

import { db } from "@/lib/db/client";
import { CreateVendorSchema } from "@/lib/validations/index";
import { PutCommand, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { revalidatePath } from "next/cache";
import { v4 as uuidv4 } from 'uuid';
import { Vendor, VendorType } from "@/lib/types/index";

const TABLE_NAME = process.env.DYNAMODB_TABLE_NAME || 'VibeStudioMVP';

export async function createVendor(formData: FormData) {
  const rawData = {
    name: formData.get('name') as string,
    city: formData.get('city') as string,
    type: formData.get('type') as VendorType,
    services: (formData.get('services') as string)?.split(',').map(s => s.trim()).filter(Boolean) || [],
  };

  const validated = CreateVendorSchema.safeParse(rawData);

  if (!validated.success) {
    return { success: false, error: validated.error.flatten().fieldErrors };
  }

  const id = uuidv4();
  const timestamp = new Date().toISOString();

  try {
    await db.send(new PutCommand({
      TableName: TABLE_NAME,
      Item: {
        PK: `VENDOR#${id}`,
        SK: 'PROFILE',
        GSI1PK: `TYPE#${validated.data.type}`,
        GSI1SK: `CITY#${validated.data.city}`,
        id,
        ...validated.data,
        createdAt: timestamp,
        updatedAt: timestamp,
        entityType: 'VENDOR'
      }
    }));

    revalidatePath('/vendors');
    return { success: true };
  } catch (error) {
    console.error("Failed to create vendor:", error);
    return { success: false, error: "Failed to create vendor" };
  }
}

export async function getVendors() {
  try {
    const command = new ScanCommand({
      TableName: TABLE_NAME,
      FilterExpression: "begins_with(PK, :pkPrefix) AND SK = :skProfile",
      ExpressionAttributeValues: {
        ":pkPrefix": "VENDOR#",
        ":skProfile": "PROFILE"
      }
    });

    const response = await db.send(command);
    return (response.Items || []) as Vendor[];
  } catch (error) {
    console.error("Failed to fetch vendors:", error);
    return [];
  }
}
