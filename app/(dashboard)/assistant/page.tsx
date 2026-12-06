"use client";

import { useState, useRef, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Badge, Button } from "@polaris-frame/ui";
import { Send, Sparkles, Wrench, ArrowRight, ChevronRight, Plus, Command } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useSession } from "@/lib/auth/auth-client";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  toolCall?: { name: string; arguments: string; status: "executing" | "success" | "failed" };
  toolResult?: Record<string, unknown>;
}

const SUGGESTED_PROMPTS = [
  "Summarize all active project statuses",
  "Create a follow-up task for the most recent lead",
  "Draft a quotation for a 2BHK renovation",
  "Which projects have pending payments?",
];

function AssistantPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session");
  const { data: authSession } = useSession();

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const userName = authSession?.user?.name?.split(" ")[0] || "there";

  // On bare /assistant (no session param): redirect to the most recent session, if one exists.
  useEffect(() => {
    if (sessionId) return;
    fetch("/api/chat/sessions")
      .then((r) => r.json())
      .then((data: { id: string }[]) => {
        if (Array.isArray(data) && data.length > 0) {
          router.replace(`/assistant?session=${data[0].id}`);
        }
      })
      .catch(() => {});
  }, [sessionId, router]);

  const fetchMessages = useCallback(async () => {
    if (!sessionId) return;
    try {
      const res = await fetch(`/api/chat?sessionId=${sessionId}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setMessages(
          data.map((m: Message) => ({
            id: m.id || String(Math.random()),
            role: m.role,
            content: m.content || "",
            timestamp: new Date(m.timestamp),
            toolCall: m.toolCall,
            toolResult: m.toolResult,
          }))
        );
      }
    } catch (e) {
      console.error(e);
    }
  }, [sessionId]);

  useEffect(() => {
    setMessages([]);
    fetchMessages();
  }, [fetchMessages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const startNewSession = async () => {
    // Already on an empty session — don't spawn another one.
    if (messages.length === 0 && sessionId) return;

    // Check if the most-recent session is still untouched (title === "New Chat").
    // If so, navigate to it rather than creating a duplicate blank session.
    try {
      const res = await fetch("/api/chat/sessions");
      const sessions: { id: string; title: string }[] = await res.json();
      if (sessions.length > 0 && sessions[0].title === "New Chat") {
        router.push(`/assistant?session=${sessions[0].id}`);
        return;
      }
    } catch {
      // fall through and create a new one
    }

    const res = await fetch("/api/chat/sessions", { method: "POST" });
    const data = await res.json();
    router.push(`/assistant?session=${data.id}`);
  };

  const handleSend = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || isLoading) return;

    // Auto-create session if none
    let activeSessionId = sessionId;
    if (!activeSessionId) {
      const res = await fetch("/api/chat/sessions", { method: "POST" });
      const data = await res.json();
      activeSessionId = data.id;
      router.push(`/assistant?session=${data.id}`);
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, sessionId: activeSessionId }),
      });
      const assistantMsg = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: assistantMsg.id || String(Math.random()),
          role: assistantMsg.role || "assistant",
          content: assistantMsg.content || "",
          timestamp: new Date(assistantMsg.timestamp),
          toolCall: assistantMsg.toolCall,
          toolResult: assistantMsg.toolResult,
        },
      ]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full flex-col bg-white">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-black/8 bg-[#fafafa] px-6 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-black/8 bg-white text-[#101010] shadow-xs">
            <Command className="h-3.5 w-3.5" />
          </div>
          <div>
            <h1 className="text-sm font-semibold leading-none tracking-[-0.01em] text-[#101010]">
              Atelier Assistant
            </h1>
            <p className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-[#616161]">
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-[#136835]" />
              Agent Intelligence Active
            </p>
          </div>
        </div>
        <Button variant="secondary" size="sm" onClick={startNewSession}>
          <Plus className="h-3.5 w-3.5" />
          New Chat
        </Button>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="mx-auto w-full max-w-3xl flex-1 space-y-5 overflow-y-auto px-6 py-6"
      >
        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-start space-y-8 pt-6">
            <div>
              <p className="text-3xl font-bold leading-tight tracking-[-0.03em] text-[#101010]">
                Hello, {userName}
              </p>
              <p className="text-3xl font-bold leading-tight tracking-[-0.03em] text-[#616161]">
                How can I help you today?
              </p>
            </div>
            <div className="flex w-full flex-col gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="group flex w-full cursor-pointer items-center justify-between rounded-xl border border-black/8 bg-[#f7f7f7] px-4 py-3 text-left transition-colors hover:border-black/15 hover:bg-[#f2f2f2]"
                >
                  <span className="text-sm font-medium text-[#303030] transition-colors group-hover:text-[#101010]">
                    {prompt}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#8a8a8a] transition-colors group-hover:text-[#101010]" />
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn("flex flex-col", msg.role === "user" ? "items-end" : "items-start")}
          >
            {msg.toolCall && (
              <div className="mb-2 flex items-center gap-2 self-start rounded-lg border border-black/8 bg-[#f7f7f7] px-3 py-1.5">
                <Wrench className="h-3.5 w-3.5 text-[#616161]" />
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#303030]">
                  Tool: {msg.toolCall.name.replace(/_/g, " ")}
                </span>
                <Badge tone="success">Executed</Badge>
              </div>
            )}
            <div
              className={cn(
                "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                msg.role === "user"
                  ? "rounded-br-sm bg-[#101010] font-medium text-white"
                  : "rounded-bl-sm border border-black/8 bg-[#f7f7f7] text-[#101010]"
              )}
            >
              {msg.content}
              {msg.toolResult && (
                <div className="mt-3 border-t border-black/8 pt-3">
                  {renderToolResult(msg.toolResult)}
                </div>
              )}
            </div>
            <span className="mt-1.5 px-1 text-[11px] font-medium text-[#616161]">
              {msg.role === "user" ? "You" : "Atelier"} ·{" "}
              {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        ))}

        {isLoading && (
          <div className="flex flex-col items-start">
            <div className="rounded-2xl rounded-bl-sm border border-black/8 bg-[#f7f7f7] px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#101010] [animation-delay:0ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#101010] [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#101010] [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="shrink-0 border-t border-black/8 bg-white px-6 py-4">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-end gap-2 rounded-2xl border border-black/15 bg-[#fafafa] px-4 py-2.5 transition-all focus-within:border-[#005bd3] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#005bd3]/15">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Ask anything about your projects, leads, or quotations…"
              rows={1}
              className="max-h-[120px] flex-1 resize-none overflow-y-auto border-none bg-transparent text-sm leading-relaxed text-[#101010] placeholder:text-[#8a8a8a] focus:outline-none"
            />
            <Button
              type="button"
              size="sm"
              pill
              aria-label="Send message"
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
            >
              <Send className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="mt-2.5 flex items-center gap-3 px-1">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#616161]" />
              <span className="text-[11px] font-medium text-[#616161]">Powered by Gemma 3</span>
            </div>
            <span className="text-[#8a8a8a]">·</span>
            <span className="text-[11px] font-medium text-[#616161]">
              Enter to send · Shift+Enter for new line
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface ToolResult {
  data?: Record<string, string>;
  entityType?: string;
  entityId?: string;
}

function renderToolResult(result: unknown) {
  const toolResult = result as ToolResult;
  if (!toolResult.data) return null;
  const { entityType, entityId, data } = toolResult;

  let path = "";
  if (entityType === "lead") path = `/leads/${entityId}`;
  else if (entityType === "project") path = `/projects/${entityId}`;
  else if (entityType === "quotation") path = `/quotation/${entityId}`;
  else if (entityType === "site-visit") path = `/site-visit/${entityId}`;

  return (
    <div className="mt-1 flex flex-col gap-2 rounded-xl border border-black/8 bg-white p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#616161]">
            {entityType}
          </p>
          <p className="text-xs font-semibold text-[#101010]">
            {data?.name || data?.title || data?.location || "New Entry"}
          </p>
        </div>
        <Badge tone="neutral">Active</Badge>
      </div>
      {path && (
        <Link
          href={path}
          className="group mt-0.5 flex items-center gap-1.5 text-xs font-medium text-[#005bd3] transition-opacity hover:underline"
        >
          View Record
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}

export default function AssistantPage() {
  return (
    <Suspense>
      <AssistantPageInner />
    </Suspense>
  );
}
