import { db, TABLE_NAME } from "./dynamodb";
import { PutCommand, QueryCommand, DeleteCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { v4 as uuidv4 } from "uuid";

export interface LogMessage {
  role: "user" | "assistant";
  content: string;
}

export interface LogSessionParams {
  agentId: string;
  sessionId: string;
  source: string;
  country?: string;
}

export async function logMessage(params: {
  agentId: string;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  metadata?: Record<string, unknown>;
}) {
  const timestamp = new Date().toISOString();
  try {
    await db.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          PK: `LOG#${params.agentId}`,
          SK: `SESSION#${params.sessionId}#MS#${timestamp}#${params.role.toUpperCase()}`,
          role: params.role,
          content: params.content,
          metadata: params.metadata || {},
          timestamp,
        },
      })
    );
  } catch (e) {
    console.error("Failed to log message:", e);
  }
}

export async function ensureSession(params: LogSessionParams) {
  const timestamp = new Date().toISOString();
  try {
    await db.send(
      new UpdateCommand({
        TableName: TABLE_NAME,
        Key: {
          PK: `LOG#${params.agentId}`,
          SK: `SESSION#${params.sessionId}#PROFILE`,
        },
        UpdateExpression:
          "SET sessionId = :sid, agentId = :aid, #src = :src, country = :cnt, created_at = if_not_exists(created_at, :ts), last_activity = :ts, GSI1PK = :gpk, GSI1SK = if_not_exists(GSI1SK, :gsk)",
        ExpressionAttributeNames: {
          "#src": "source",
        },
        ExpressionAttributeValues: {
          ":sid": params.sessionId,
          ":aid": params.agentId,
          ":src": params.source,
          ":cnt": params.country || "Unknown",
          ":ts": timestamp,
          ":gpk": `AGENT#${params.agentId}#SESSIONS`,
          ":gsk": timestamp,
        },
      })
    );
  } catch (e) {
    console.error("Failed to ensure session:", e);
  }
}

export async function getSessionMessages(agentId: string, sessionId: string, limit = 20) {
  try {
    const res = await db.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
        ExpressionAttributeValues: {
          ":pk": `LOG#${agentId}`,
          ":sk": `SESSION#${sessionId}#MS#`,
        },
        ScanIndexForward: false,
        Limit: limit,
      })
    );
    return (res.Items || [])
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
      .map((item) => ({
        role: item.role,
        content: item.content,
        metadata: item.metadata,
        timestamp: item.timestamp,
      }));
  } catch (e) {
    console.error("Failed to fetch session messages:", e);
    return [];
  }
}

export async function deleteSessionMessages(agentId: string, sessionId: string) {
  try {
    const res = await db.send(
      new QueryCommand({
        TableName: TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
        ExpressionAttributeValues: {
          ":pk": `LOG#${agentId}`,
          ":sk": `SESSION#${sessionId}#`,
        },
      })
    );
    if (res.Items && res.Items.length > 0) {
      const deletePromises = res.Items.map((item) =>
        db.send(
          new DeleteCommand({
            TableName: TABLE_NAME,
            Key: { PK: item.PK, SK: item.SK },
          })
        )
      );
      await Promise.all(deletePromises);
    }
    return true;
  } catch (e) {
    console.error("Failed to delete session messages:", e);
    return false;
  }
}
export interface UsageParams {
  userId: string;
  agentId?: string;
  type: "PROMPT_GEN" | "CHAT";
  model: string;
  input: unknown;
  output: unknown;
  tokens: {
    prompt: number;
    completion: number;
    total: number;
  };
  metadata?: Record<string, unknown>;
}

export async function recordUsage(params: UsageParams) {
  const timestamp = new Date().toISOString();
  const usageId = uuidv4().slice(0, 8); // Short random ID for uniqueness in the same millisecond

  try {
    await db.send(
      new PutCommand({
        TableName: TABLE_NAME,
        Item: {
          PK: `USAGE#USER#${params.userId}`,
          SK: `LOG#${timestamp}#${usageId}`,
          GSI1PK: params.agentId ? `USAGE#AGENT#${params.agentId}` : undefined,
          GSI1SK: `LOG#${timestamp}`,
          type: params.type,
          model: params.model,
          input: params.input,
          output: params.output,
          tokens: params.tokens,
          metadata: params.metadata || {},
          timestamp,
        },
      })
    );
  } catch (e) {
    console.error("Failed to record usage:", e);
  }
}
