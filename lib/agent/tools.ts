import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import crypto from "crypto";
import { leadSchema, callLogSchema, taskSchema, projectSchema, siteVisitSchema, paymentSchema } from "@/lib/validations";

export interface ToolExecutionResponse {
    success: boolean;
    message: string;
    data?: any;
    entityType?: string;
    entityId?: string;
}

export const tools = {
    add_lead: async (userId: string, args: { name: string; phone: string; email?: string; source: string }): Promise<ToolExecutionResponse> => {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const leadItem = {
            PK: `LEAD#${id}`,
            SK: `METADATA#${id}`,
            GSI1PK: `LEAD`,
            GSI1SK: `${id}`,
            GSI2PK: `USER#${userId}`,
            GSI2SK: `LEAD#new`,
            id,
            ...args,
            status: "new",
            lead_score: 0,
            createdAt: now,
            updatedAt: now,
        };
        await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: leadItem }));
        return { success: true, message: `Lead '${args.name}' has been successfully added.`, data: leadItem, entityType: 'lead', entityId: id };
    },

    start_site_visit: async (userId: string, args: { leadId: string; location: string }): Promise<ToolExecutionResponse> => {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const newVisit = {
            PK: `LEAD#${args.leadId}`,
            SK: `SITEVISIT#${id}`,
            GSI1PK: `SITEVISIT`,
            GSI1SK: id,
            id,
            leadId: args.leadId,
            propertyInfo: { location: args.location, type: "flat", bhk: 2, area: 1000 },
            measurements: [],
            requirements: [],
            preferences: { style: "Modern", colors: [], materials: [] },
            timeline: "TBD",
            status: "draft",
            createdAt: now,
            updatedAt: now,
        };
        await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newVisit }));
        return { success: true, message: `Site visit for location '${args.location}' has been initialized.`, data: newVisit, entityType: 'site-visit', entityId: id };
    },

    add_follow_up: async (userId: string, args: { leadId: string; summary: string; nextStep: string; followUpDate?: string }): Promise<ToolExecutionResponse> => {
        const now = new Date().toISOString();
        const timestamp = Date.now();
        const id = crypto.randomUUID();
        const callLogItem = {
            PK: `LEAD#${args.leadId}`,
            SK: `CALL#${timestamp}`,
            id,
            leadId: args.leadId,
            summary: args.summary,
            next_step: args.nextStep,
            follow_up_date: args.followUpDate || "",
            date: now,
        };
        await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: callLogItem }));
        
        // Update lead metadata
        await db.send(new UpdateCommand({
            TableName: DYNAMO_TABLE_NAME,
            Key: { PK: `LEAD#${args.leadId}`, SK: `METADATA#${args.leadId}` },
            UpdateExpression: "SET last_contacted_at = :now, next_follow_up = :followup",
            ExpressionAttributeValues: { ":now": now, ":followup": args.followUpDate || "" },
        }));

        return { success: true, message: `Follow-up recorded: ${args.summary}`, data: callLogItem, entityType: 'lead', entityId: args.leadId };
    },

    add_next_action: async (userId: string, args: { entityId: string; entityType: 'lead' | 'project'; title: string; dueDate: string }): Promise<ToolExecutionResponse> => {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const PK = args.entityType === 'project' ? `PROJECT#${args.entityId}` : `LEAD#${args.entityId}`;
        const newTask = {
            PK,
            SK: `TASK#${id}`,
            GSI1PK: `USER#${userId}`,
            GSI1SK: `TASK#open#${args.dueDate}`,
            id,
            entityId: args.entityId,
            entityType: args.entityType,
            title: args.title,
            dueDate: args.dueDate,
            status: "open",
            assigned_to: userId,
            createdAt: now,
            updatedAt: now,
        };
        await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newTask }));
        return { success: true, message: `Action '${args.title}' added (Due: ${args.dueDate})`, data: newTask, entityType: args.entityType, entityId: args.entityId };
    },

    convert_lead: async (userId: string, args: { leadId: string; projectName: string }): Promise<ToolExecutionResponse> => {
        const projectId = crypto.randomUUID();
        const now = new Date().toISOString();
        
        const projectItem = {
            PK: `PROJECT#${projectId}`,
            SK: `METADATA#${projectId}`,
            GSI1PK: `PROJECT`,
            GSI1SK: `${projectId}`,
            GSI2PK: `USER#${userId}`,
            GSI2SK: `PROJECT#planning`,
            id: projectId,
            name: args.projectName,
            leadId: args.leadId,
            status: "planning",
            createdAt: now,
            updatedAt: now,
        };

        await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: projectItem }));
        
        // Update lead status
        await db.send(new UpdateCommand({
            TableName: DYNAMO_TABLE_NAME,
            Key: { PK: `LEAD#${args.leadId}`, SK: `METADATA#${args.leadId}` },
            UpdateExpression: "SET #st = :converted",
            ExpressionAttributeNames: { "#st": "status" },
            ExpressionAttributeValues: { ":converted": "converted" },
        }));

        return { success: true, message: `Lead converted to project: ${args.projectName}`, data: projectItem, entityType: 'project', entityId: projectId };
    },

    record_payment: async (userId: string, args: { projectId: string; amount: number; milestone: string }): Promise<ToolExecutionResponse> => {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const newPayment = {
            PK: `PROJECT#${args.projectId}`,
            SK: `PAYMENT#${id}`,
            GSI1PK: `PAYMENT`,
            GSI1SK: id,
            id,
            ...args,
            status: "paid",
            recordedAt: now,
            createdAt: now,
            updatedAt: now,
        };
        await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newPayment }));
        return { success: true, message: `Payment of ${args.amount} for milestone ${args.milestone} recorded.`, data: newPayment, entityType: 'project', entityId: args.projectId };
    },

    create_quotation: async (userId: string, args: { projectId: string; total: number }): Promise<ToolExecutionResponse> => {
        const id = crypto.randomUUID();
        const now = new Date().toISOString();
        const newQuotation = {
            PK: `PROJECT#${args.projectId}`,
            SK: `QUOTATION#${id}`,
            GSI1PK: `QUOTATION`,
            GSI1SK: id,
            id,
            ...args,
            version: 1,
            lineItems: [{ roomName: "All", item: "Base Project", details: "Standard Execution", quantity: 1, amount: args.total }],
            discount: 0,
            finalPrice: args.total,
            validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            createdAt: now,
            updatedAt: now,
        };
        await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: newQuotation }));
        return { success: true, message: `Draft quotation of ${args.total} created.`, data: newQuotation, entityType: 'project', entityId: args.projectId };
    }
};

export const toolDefinitions = [
    {
        name: "add_lead",
        description: "Add a new client lead.",
        parameters: {
            type: "object",
            properties: {
                name: { type: "string" },
                phone: { type: "string" },
                email: { type: "string" },
                source: { type: "string", enum: ["facebook_ads", "whatsapp", "referral", "other"] }
            },
            required: ["name", "phone", "source"]
        }
    },
    {
        name: "start_site_visit",
        description: "Initialize a site visit record for a lead.",
        parameters: {
            type: "object",
            properties: {
                leadId: { type: "string" },
                location: { type: "string" }
            },
            required: ["leadId", "location"]
        }
    },
    {
        name: "add_follow_up",
        description: "Record a call summary and set next follow up date for a lead.",
        parameters: {
            type: "object",
            properties: {
                leadId: { type: "string" },
                summary: { type: "string" },
                nextStep: { type: "string" },
                followUpDate: { type: "string", description: "YYYY-MM-DD" }
            },
            required: ["leadId", "summary", "nextStep"]
        }
    },
    {
        name: "add_next_action",
        description: "Add a specific executable task for a lead or project.",
        parameters: {
            type: "object",
            properties: {
                entityId: { type: "string" },
                entityType: { type: "string", enum: ["lead", "project"] },
                title: { type: "string" },
                dueDate: { type: "string", description: "YYYY-MM-DD" }
            },
            required: ["entityId", "entityType", "title", "dueDate"]
        }
    },
    {
        name: "convert_lead",
        description: "Convert a lead into a formal interior design project.",
        parameters: {
            type: "object",
            properties: {
                leadId: { type: "string" },
                projectName: { type: "string" }
            },
            required: ["leadId", "projectName"]
        }
    },
    {
        name: "record_payment",
        description: "Record a financial payment for a project.",
        parameters: {
            type: "object",
            properties: {
                projectId: { type: "string" },
                amount: { type: "number" },
                milestone: { type: "string" }
            },
            required: ["projectId", "amount", "milestone"]
        }
    },
    {
        name: "create_quotation",
        description: "Draft a new formal quotation for a project.",
        parameters: {
            type: "object",
            properties: {
                projectId: { type: "string" },
                total: { type: "number" }
            },
            required: ["projectId", "total"]
        }
    }
];
