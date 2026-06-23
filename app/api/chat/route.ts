import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand, GetCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";
import { getSessionWithOrg, orgGsi1pk } from "@/lib/auth/tenant";
import crypto from "crypto";
import OpenAI from "openai";
import { tools } from "@/lib/agent/tools";
import { toolDefinitions } from "@/lib/agent/tool-schemas";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

const openai = new OpenAI({
  apiKey: process.env.GOOGLE_AI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();

    if (!session.user?.email) return new Response("Unauthorized", { status: 401 });

    const { content, sessionId } = await req.json();
    const userEmail = session.user.email;
    const userId = session.user.id;
    const now = new Date().toISOString();

    // 1. Fetch org-scoped context
    const leadsResp = await db.send(
      new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk",
        ExpressionAttributeValues: { ":pk": orgGsi1pk(orgId, "LEAD") },
        Limit: 10,
      })
    );
    const contextLeads =
      leadsResp.Items?.map((l) => ({ id: l.id, name: l.name, status: l.status })) || [];

    const projectsResp = await db.send(
      new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        IndexName: "GSI1",
        KeyConditionExpression: "GSI1PK = :pk",
        ExpressionAttributeValues: { ":pk": orgGsi1pk(orgId, "PROJECT") },
        Limit: 10,
      })
    );
    const contextProjects =
      projectsResp.Items?.map((p) => ({ id: p.id, name: p.name, status: p.status })) || [];

    // 2. Fetch enabled tools for this user
    const toolPrefsResp = await db.send(
      new GetCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: { PK: `USER#${userEmail}`, SK: "TOOL_PREFS" },
      })
    );
    const enabledToolNames: string[] =
      toolPrefsResp.Item?.enabledTools ?? toolDefinitions.map((t) => t.name);
    const activeToolDefs = toolDefinitions.filter((t) => enabledToolNames.includes(t.name));

    // 3. Fetch chat history (session-scoped or legacy)
    let history: { role: string; content: string }[] = [];
    if (sessionId) {
      const historyResp = await db.send(
        new QueryCommand({
          TableName: DYNAMO_TABLE_NAME,
          KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
          ExpressionAttributeValues: {
            ":pk": `USER#${userEmail}`,
            ":sk": `SMSG#${sessionId}#`,
          },
          Limit: 20,
          ScanIndexForward: false,
        })
      );
      history = (historyResp.Items || []).reverse().map((m) => ({
        role: m.role,
        content: m.content,
      }));
    } else {
      // Legacy: old flat MESSAGE# messages
      const historyResp = await db.send(
        new QueryCommand({
          TableName: DYNAMO_TABLE_NAME,
          KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
          ExpressionAttributeValues: { ":pk": `USER#${userEmail}`, ":sk": "MESSAGE#" },
          Limit: 10,
          ScanIndexForward: false,
        })
      );
      history = (historyResp.Items || []).reverse().map((m) => ({
        role: m.role,
        content: m.content,
      }));
    }

    // 4. Save user message
    const userMessageId = crypto.randomUUID();
    const msgSkPrefix = sessionId ? `SMSG#${sessionId}` : "MESSAGE";
    const userEntry = {
      PK: `USER#${userEmail}`,
      SK: `${msgSkPrefix}#${now}#${userMessageId}`,
      id: userMessageId,
      userId: userEmail,
      role: "user",
      content,
      timestamp: now,
      ...(sessionId ? { sessionId } : {}),
    };
    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: userEntry }));

    // 5. Update session title if this is the first message
    if (sessionId && history.length === 0) {
      const shortTitle = content.slice(0, 60) + (content.length > 60 ? "…" : "");
      await db.send(
        new UpdateCommand({
          TableName: DYNAMO_TABLE_NAME,
          Key: { PK: `USER#${userEmail}`, SK: `SESSION#${sessionId}` },
          UpdateExpression: "SET title = :t, lastMessageAt = :lm",
          ExpressionAttributeValues: { ":t": shortTitle, ":lm": now },
        })
      );
    } else if (sessionId) {
      // Just update lastMessageAt
      await db.send(
        new UpdateCommand({
          TableName: DYNAMO_TABLE_NAME,
          Key: { PK: `USER#${userEmail}`, SK: `SESSION#${sessionId}` },
          UpdateExpression: "SET lastMessageAt = :lm",
          ExpressionAttributeValues: { ":lm": now },
        })
      );
    }

    // 6. Initial OpenAI call
    const systemPrompt = `You are the Atelier Assistant, an interior design studio operating system.
You help the ops team manage leads, projects, tasks, and quotations via natural language.

Available tools:
- create_lead: Add a new client enquiry to the CRM
- create_task: Schedule a follow-up, site visit, or any action for a lead or project
- create_quotation: Generate a quotation with itemised costs for a lead or project
- fetch_project_summary: Get current status, task counts, and financials for a project

CURRENT ORG CONTEXT (use IDs from here when invoking tools):
LEADS: ${JSON.stringify(contextLeads)}
PROJECTS: ${JSON.stringify(contextProjects)}

Rules:
- Always use a tool when the user asks to create, add, or fetch something. Do not just describe it.
- When creating a task or quotation, match lead/project names to IDs from the context above.
- After tool execution, confirm what was done in plain language.
- If you need an ID you don't have, ask the user to clarify.`;

    const messages: ChatCompletionMessageParam[] = [
      { role: "system", content: systemPrompt },
      ...(history as ChatCompletionMessageParam[]),
      { role: "user", content },
    ];

    const completion = await openai.chat.completions.create({
      model: "gemma-3-31b-it",
      messages,
      ...(activeToolDefs.length > 0
        ? {
            tools: activeToolDefs.map((t) => ({ type: "function" as const, function: t })),
            tool_choice: "auto",
          }
        : {}),
    });

    const choice = completion.choices[0];
    let assistantMessage: ChatCompletionMessageParam;

    if (choice.message.tool_calls) {
      const toolCalls = choice.message.tool_calls;
      const toolEntries: ChatCompletionMessageParam[] = [];

      for (const toolCall of toolCalls) {
        if (toolCall.type !== "function") continue;

        const name = toolCall.function.name as keyof typeof tools;
        const args = JSON.parse(toolCall.function.arguments);

        const result = await tools[name](userId, args, orgId);

        toolEntries.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });

        const toolMsgId = crypto.randomUUID();
        const toolNow = new Date().toISOString();
        await db.send(
          new PutCommand({
            TableName: DYNAMO_TABLE_NAME,
            Item: {
              PK: `USER#${userEmail}`,
              SK: `${msgSkPrefix}#${toolNow}#${toolMsgId}`,
              role: "assistant",
              content: `Executing ${name}...`,
              toolCall: { name, arguments: toolCall.function.arguments, status: "success" },
              toolResult: result,
              timestamp: toolNow,
              ...(sessionId ? { sessionId } : {}),
            },
          })
        );
      }

      const finalCompletion = await openai.chat.completions.create({
        model: "gemma-3-31b-it",
        messages: [...messages, choice.message, ...toolEntries],
      });

      assistantMessage = finalCompletion.choices[0].message as ChatCompletionMessageParam;
    } else {
      assistantMessage = choice.message as ChatCompletionMessageParam;
    }

    const assistantNow = new Date().toISOString();
    const assistantMessageId = crypto.randomUUID();

    const savedAssistantMsg = {
      PK: `USER#${userEmail}`,
      SK: `${msgSkPrefix}#${assistantNow}#${assistantMessageId}`,
      id: assistantMessageId,
      userId: userEmail,
      role: "assistant",
      content: assistantMessage.content || "Action completed.",
      timestamp: assistantNow,
      ...(sessionId ? { sessionId } : {}),
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: savedAssistantMsg }));

    return Response.json(savedAssistantMsg);
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { session } = await getSessionWithOrg();
    if (!session.user?.email) return new Response("Unauthorized", { status: 401 });

    const userEmail = session.user.email;
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    const skPrefix = sessionId ? `SMSG#${sessionId}#` : "MESSAGE#";

    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
      ExpressionAttributeValues: { ":pk": `USER#${userEmail}`, ":sk": skPrefix },
      ScanIndexForward: true,
    });

    const response = await db.send(command);
    return Response.json(
      response.Items?.map((item) => ({
        id: item.id || crypto.randomUUID(),
        role: item.role,
        content: item.content,
        timestamp: new Date(item.timestamp),
        toolCall: item.toolCall,
        toolResult: item.toolResult,
      })) || []
    );
  } catch (error) {
    console.error("Chat GET error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
