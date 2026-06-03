import { db, DYNAMO_TABLE_NAME } from "@/lib/db/client";
import { PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import { getSessionWithOrg, orgGsi1pk } from "@/lib/auth/tenant";
import crypto from "crypto";
import OpenAI from "openai";
import { tools } from "@/lib/agent/tools";
import { toolDefinitions } from "@/lib/agent/tool-schemas";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();

    if (!session.user?.email) return new Response("Unauthorized", { status: 401 });

    const { content } = await req.json();
    const userEmail = session.user.email;
    const userId = session.user.id;
    const now = new Date().toISOString();

    // 1. Fetch org-scoped context (Recent Leads/Projects) to help agent with IDs
    const leadsCommand = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk",
      ExpressionAttributeValues: { ":pk": orgGsi1pk(orgId, "LEAD") },
      Limit: 10,
    });
    const leadsResp = await db.send(leadsCommand);
    const contextLeads =
      leadsResp.Items?.map((l) => ({ id: l.id, name: l.name, status: l.status })) || [];

    const projectsCommand = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1PK = :pk",
      ExpressionAttributeValues: { ":pk": orgGsi1pk(orgId, "PROJECT") },
      Limit: 10,
    });
    const projectsResp = await db.send(projectsCommand);
    const contextProjects =
      projectsResp.Items?.map((p) => ({ id: p.id, name: p.name, status: p.status })) || [];

    // 2. Fetch Chat History
    const historyCommand = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
      ExpressionAttributeValues: { ":pk": `USER#${userEmail}`, ":sk": "MESSAGE#" },
      Limit: 10,
      ScanIndexForward: false, // Latest first
    });
    const historyResp = await db.send(historyCommand);
    const history = (historyResp.Items || []).reverse().map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // 3. Save User Message
    const userMessageId = crypto.randomUUID();
    const userEntry = {
      PK: `USER#${userEmail}`,
      SK: `MESSAGE#${now}#${userMessageId}`,
      id: userMessageId,
      userId: userEmail,
      role: "user",
      content,
      timestamp: now,
    };
    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: userEntry }));

    // 4. Initial OpenAI Call
    const systemPrompt = `You are the Atelier Assistant for Reflect Your Vibe (RYV), an interior design studio operating system.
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
      model: "gpt-4o",
      messages,
      tools: toolDefinitions.map((t) => ({ type: "function", function: t })),
      tool_choice: "auto",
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

        // Execute Tool (pass orgId so agent-created entities are tenant-scoped)
        const result = await tools[name](userId, args, orgId);

        toolEntries.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result),
        });

        // Save Tool Execution Message to DB (Hidden or meta)
        const toolMsgId = crypto.randomUUID();
        await db.send(
          new PutCommand({
            TableName: DYNAMO_TABLE_NAME,
            Item: {
              PK: `USER#${userEmail}`,
              SK: `MESSAGE#${new Date().toISOString()}#${toolMsgId}`,
              role: "assistant",
              content: `Executing ${name}...`,
              toolCall: { name, arguments: toolCall.function.arguments, status: "success" },
              toolResult: result,
              timestamp: new Date().toISOString(),
            },
          })
        );
      }

      // Final completion with tool results
      const finalCompletion = await openai.chat.completions.create({
        model: "gpt-4o",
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
      SK: `MESSAGE#${assistantNow}#${assistantMessageId}`,
      id: assistantMessageId,
      userId: userEmail,
      role: "assistant",
      content: assistantMessage.content || "Action completed.",
      timestamp: assistantNow,
    };

    await db.send(new PutCommand({ TableName: DYNAMO_TABLE_NAME, Item: savedAssistantMsg }));

    return Response.json(savedAssistantMsg);
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET() {
  try {
    const { session } = await getSessionWithOrg();
    if (!session.user?.email) return new Response("Unauthorized", { status: 401 });

    const userId = session.user.email;
    const command = new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :sk)",
      ExpressionAttributeValues: { ":pk": `USER#${userId}`, ":sk": "MESSAGE#" },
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
