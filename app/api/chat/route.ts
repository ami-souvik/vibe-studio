import { supabase } from "@/lib/db/supabase";
import { getSessionWithOrg } from "@/lib/auth/tenant";
import crypto from "crypto";
import { GoogleGenAI } from "@google/genai";
import { tools } from "@/lib/agent/tools";
import { toolDefinitions } from "@/lib/agent/tool-schemas";

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_AI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { session, orgId } = await getSessionWithOrg();
    const userId = session.user.id || session.user.email;

    if (!userId) return new Response("Unauthorized", { status: 401 });

    const { content, sessionId } = await req.json();
    const now = new Date().toISOString();

    // 1. Fetch org-scoped context
    const [leadsResp, projectsResp] = await Promise.all([
      supabase.from("leads").select("id, name, status").eq("org_id", orgId).limit(10),
      supabase.from("projects").select("id, name, status").eq("org_id", orgId).limit(10),
    ]);

    const contextLeads = leadsResp.data || [];
    const contextProjects = projectsResp.data || [];

    // 2. Fetch enabled tools for this user
    const { data: toolPrefsData } = await supabase
      .from("tool_prefs")
      .select("enabled_tools")
      .eq("user_id", userId)
      .maybeSingle();

    const enabledToolNames: string[] =
      toolPrefsData?.enabled_tools ?? toolDefinitions.map((t) => t.name);
    const activeToolDefs = toolDefinitions.filter((t) => enabledToolNames.includes(t.name));

    // 3. Fetch chat history (session-scoped)
    let history: { role: string; content: string }[] = [];
    if (sessionId) {
      const { data: historyData } = await supabase
        .from("chat_messages")
        .select("role, content")
        .eq("session_id", sessionId)
        .order("created_at", { ascending: false })
        .limit(20);

      history = (historyData || []).reverse().map((m) => ({
        role: m.role,
        content: m.content,
      }));
    }

    // 4. Save user message
    const userMessageId = crypto.randomUUID();
    if (sessionId) {
      await supabase.from("chat_messages").insert({
        id: userMessageId,
        session_id: sessionId,
        org_id: orgId,
        user_id: userId,
        role: "user",
        content,
        timestamp: now,
        created_at: now,
      });

      // Update session title if first message
      if (history.length === 0) {
        const shortTitle = content.slice(0, 60) + (content.length > 60 ? "…" : "");
        await supabase
          .from("chat_sessions")
          .update({
            title: shortTitle,
            last_message_at: now,
            updated_at: now,
          })
          .eq("id", sessionId);
      } else {
        await supabase
          .from("chat_sessions")
          .update({
            last_message_at: now,
            updated_at: now,
          })
          .eq("id", sessionId);
      }
    }

    // 5. Initial Gemini/AI call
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
- Be concise and professional. Confirm actions clearly.
- If asked about projects, leads, or tasks, use the context provided above.
- Today's date: ${now.split("T")[0]}`;

    const googleTools = [
      {
        functionDeclarations: activeToolDefs.map((t) => ({
          name: t.name,
          description: t.description,
          parameters: t.parameters as unknown as Record<string, unknown>,
        })),
      },
    ];

    const contents = [
      ...history.map((h) => ({
        role: h.role === "assistant" ? "model" : "user",
        parts: [{ text: h.content }],
      })),
      { role: "user", parts: [{ text: content }] },
    ];

    const response = await ai.models.generateContent({
      model: "gemma-3-31b-it",
      contents,
      config: {
        systemInstruction: { role: "system", parts: [{ text: systemPrompt }] },
        tools: googleTools,
      },
    });

    let assistantMessageContent = response.text || "";
    let executedToolCall:
      | { name: string; arguments: string; status: "success" | "failed" }
      | undefined;
    let executedToolResult: Record<string, unknown> | undefined;

    // Check for tool calls
    const candidates = response.candidates;
    const functionCalls = candidates?.[0]?.content?.parts?.filter((p) => !!p.functionCall);

    if (functionCalls && functionCalls.length > 0) {
      const call = functionCalls[0].functionCall!;
      const toolName = call.name || "unknown";
      const toolArgs = call.args || {};

      executedToolCall = {
        name: toolName,
        arguments: JSON.stringify(toolArgs),
        status: "success",
      };

      let toolResult: { success: boolean; message: string; data?: unknown };
      try {
        if (toolName === "create_quotation") {
          toolResult = await tools.create_quotation(
            userId,
            toolArgs as Parameters<typeof tools.create_quotation>[1],
            orgId
          );
        } else if (toolName === "create_lead") {
          toolResult = await tools.create_lead(
            userId,
            toolArgs as Parameters<typeof tools.create_lead>[1],
            orgId
          );
        } else if (toolName === "create_task") {
          toolResult = await tools.create_task(
            userId,
            toolArgs as Parameters<typeof tools.create_task>[1],
            orgId
          );
        } else if (toolName === "fetch_project_summary") {
          toolResult = await tools.fetch_project_summary(
            userId,
            toolArgs as Parameters<typeof tools.fetch_project_summary>[1],
            orgId
          );
        } else {
          toolResult = { success: false, message: `Unknown tool: ${toolName}` };
        }
      } catch (err: unknown) {
        const error = err as { message?: string };
        toolResult = { success: false, message: error.message || "Tool execution failed" };
        if (executedToolCall) {
          executedToolCall.status = "failed";
        }
      }

      executedToolResult = toolResult as Record<string, unknown>;

      // Send tool result back to Gemini for final response
      const finalContents = [
        ...contents,
        {
          role: "model",
          parts: [{ functionCall: call }],
        },
        {
          role: "user",
          parts: [
            {
              functionResponse: {
                name: toolName,
                response: { result: toolResult },
              },
            },
          ],
        },
      ];

      const finalResponse = await ai.models.generateContent({
        model: "gemma-3-31b-it",
        contents: finalContents,
        config: {
          systemInstruction: { role: "system", parts: [{ text: systemPrompt }] },
          tools: googleTools,
        },
      });

      assistantMessageContent = finalResponse.text || "Action completed.";
    }

    const assistantNow = new Date().toISOString();
    const assistantMessageId = crypto.randomUUID();

    const savedAssistantMsg = {
      id: assistantMessageId,
      session_id: sessionId || null,
      org_id: orgId,
      user_id: userId,
      role: "assistant",
      content: assistantMessageContent || "Action completed.",
      timestamp: assistantNow,
      created_at: assistantNow,
      metadata: {
        toolCall: executedToolCall,
        toolResult: executedToolResult,
      },
    };

    if (sessionId) {
      await supabase.from("chat_messages").insert({
        id: assistantMessageId,
        session_id: sessionId,
        org_id: orgId,
        user_id: userId,
        role: "assistant",
        content: assistantMessageContent || "Action completed.",
        metadata: {
          toolCall: executedToolCall,
          toolResult: executedToolResult,
        },
        timestamp: assistantNow,
        created_at: assistantNow,
      });
    }

    return Response.json({
      ...savedAssistantMsg,
      toolCall: executedToolCall,
      toolResult: executedToolResult,
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { session } = await getSessionWithOrg();
    const userId = session.user.id || session.user.email;
    if (!userId) return new Response("Unauthorized", { status: 401 });

    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) {
      return Response.json([]);
    }

    const { data, error } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Chat GET error:", error);
      return Response.json([]);
    }

    return Response.json(
      (data || []).map((item) => ({
        id: item.id,
        role: item.role,
        content: item.content,
        timestamp: new Date(item.created_at || item.timestamp),
        toolCall: item.metadata?.toolCall,
        toolResult: item.metadata?.toolResult,
      }))
    );
  } catch (error) {
    console.error("Chat GET error:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
