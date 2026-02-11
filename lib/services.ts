import {
    GetCommand,
    UpdateCommand,
    TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import { db, DYNAMO_TABLE_NAME } from './db/client';

export class QuotelyService {
  private tableName = DYNAMO_TABLE_NAME;

  // --- Helpers ---
  private getCurrentTimestamp() {
    return new Date().toISOString();
  }

  generateCustomerIdentifier(name: string, phone: string): string {
    const parts = name.trim().split(/\s+/);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join('') || '';
    
    const firstLetter = firstName.charAt(0).toUpperCase();
    const last4Letters = lastName.substring(0, 4).toLowerCase();
    const last4Phone = (phone || '').replace(/\D/g, '').slice(-4);
    
    return `${firstLetter}${last4Letters}${last4Phone}`;
  }

  generateQuotationIdentifier(name: string): string {
    const parts = name.trim().split(/\s+/);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join('') || '';
    
    const firstLetter = firstName.charAt(0).toUpperCase();
    const last4Letters = lastName.substring(0, 4).toLowerCase();
    
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const timestamp = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()}-${pad(now.getHours())}-${pad(now.getMinutes())}-${pad(now.getSeconds())}`;
    
    return `${firstLetter}${last4Letters}#${timestamp}`;
  }

  // --- Organization ---
  async getOrganizationIdByName(orgName: string): Promise<string | null> {
    const slug = orgName.toLowerCase().replace(/\s+/g, '-');
    try {
      const response = await db.send(new GetCommand({
        TableName: this.tableName,
        Key: {
          PK: `ORG_NAME#${slug}`,
          SK: 'INFO',
        },
      }));
      return response.Item?.org_id || null;
    } catch (e) {
      console.error('Error fetching organization by name:', e);
      return null;
    }
  }

  async createOrganization(orgName: string): Promise<string | null> {
    const orgId = uuidv4();
    const slug = orgName.toLowerCase().replace(/\s+/g, '-');
    const timestamp = this.getCurrentTimestamp();

    const lookupItem = {
      PK: `ORG_NAME#${slug}`,
      SK: 'INFO',
      org_id: orgId,
      name: orgName,
    };

    const orgItem = {
      PK: `ORG#${orgId}`,
      SK: 'METADATA',
      name: orgName,
      slug: slug,
      created_at: timestamp,
    };

    try {
      await db.send(new TransactWriteCommand({
        TransactItems: [
          {
            Put: {
              TableName: this.tableName,
              Item: lookupItem,
              ConditionExpression: 'attribute_not_exists(PK)',
            },
          },
          {
            Put: {
              TableName: this.tableName,
              Item: orgItem,
            },
          },
        ],
      }));
      return orgId;
    } catch (e: any) {
      console.error('Error creating organization:', e);
      if (e.name === 'TransactionCanceledException') {
        return this.getOrganizationIdByName(orgName);
      }
      return null;
    }
  }

  async getOrganization(orgId: string): Promise<any | null> {
    try {
      const response = await db.send(new GetCommand({
        TableName: this.tableName,
        Key: {
          PK: `ORG#${orgId}`,
          SK: 'METADATA',
        },
      }));
      return response.Item || null;
    } catch (e) {
      console.error('Error fetching organization:', e);
      return null;
    }
  }

  async updateOrganization(orgId: string, data: any): Promise<any | null> {
    try {
      const updateExpParts: string[] = [];
      const expAttrNames: any = {};
      const expAttrValues: any = {};

      const addUpdate = (key: string, val: any) => {
        const attrKey = `#${key}`;
        const token = `:${key}`;
        expAttrNames[attrKey] = key;
        updateExpParts.push(`${attrKey} = ${token}`);
        expAttrValues[token] = val;
      };

      if (data.name !== undefined) addUpdate('name', data.name);
      if (data.tagline !== undefined) addUpdate('tagline', data.tagline);
      if (data.logo_url !== undefined) addUpdate('logo_url', data.logo_url);
      if (data.contact_number !== undefined) addUpdate('contact_number', data.contact_number);
      if (data.email !== undefined) addUpdate('email', data.email);
      if (data.address !== undefined) addUpdate('address', data.address);

      if (updateExpParts.length === 0) return null;

      const command = new UpdateCommand({
        TableName: this.tableName,
        Key: {
          PK: `ORG#${orgId}`,
          SK: 'METADATA',
        },
        UpdateExpression: `SET ${updateExpParts.join(', ')}`,
        ExpressionAttributeNames: expAttrNames,
        ExpressionAttributeValues: expAttrValues,
        ReturnValues: 'ALL_NEW',
      });

      const response = await db.send(command);
      return response.Attributes;
    } catch (e) {
      console.error('Error updating organization:', e);
      return null;
    }
  }
}

export const services = new QuotelyService();
