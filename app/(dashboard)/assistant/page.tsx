"use client";

import { useState, useRef, useEffect, useCallback, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
    <div className="flex flex-col h-full bg-[#0D0F1A]">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-[#2A2D3E] bg-[#13161F]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#F05722]/10 border border-[#F05722]/30 flex items-center justify-center">
            <Command className="h-3.5 w-3.5 text-[#F05722]" />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-[-0.02em] text-[#F0F2FA] leading-none">
              Atelier Assistant
            </h1>
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-0.5 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
              Agent Intelligence Active
            </p>
          </div>
        </div>
        <button
          onClick={startNewSession}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#1A1D2B] border border-[#2A2D3E] hover:border-[#363A52] hover:bg-[#212436] transition-all text-[#9498B8] hover:text-[#F0F2FA]"
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-[0.12em]">New Chat</span>
        </button>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 py-6 space-y-5 max-w-3xl mx-auto w-full"
      >
        {messages.length === 0 && !isLoading && (
          <div className="flex flex-col items-start pt-6 space-y-8">
            <div>
              <p className="text-3xl font-black tracking-[-0.03em] text-[#F0F2FA] leading-tight">
                Hello, {userName}
              </p>
              <p className="text-3xl font-black tracking-[-0.03em] text-[#5C6080] leading-tight">
                How can I help you today?
              </p>
            </div>
            <div className="flex flex-col gap-2 w-full">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => handleSend(prompt)}
                  className="w-full text-left px-4 py-3 rounded-xl bg-[#1A1D2B] border border-[#2A2D3E] hover:border-[#363A52] hover:bg-[#212436] transition-all group flex items-center justify-between"
                >
                  <span className="text-sm font-medium text-[#9498B8] group-hover:text-[#F0F2FA] transition-colors">
                    {prompt}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#5C6080] group-hover:text-[#F05722] transition-colors shrink-0" />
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
              <div className="flex items-center gap-2 mb-2 px-3 py-1.5 bg-[#1A1D2B] border border-[#2A2D3E] rounded-lg self-start">
                <Wrench className="w-3 h-3 text-[#5C6080]" />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8]">
                  Tool: {msg.toolCall.name.replace(/_/g, " ")}
                </span>
                <span className="text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 bg-green-500/10 text-green-400 border border-green-500/20 rounded">
                  Executed
                </span>
              </div>
            )}
            <div
              className={cn(
                "max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed",
                msg.role === "user"
                  ? "bg-[#F05722] text-white font-medium rounded-br-sm"
                  : "bg-[#1A1D2B] border border-[#2A2D3E] text-[#C8CBDF] rounded-bl-sm"
              )}
            >
              {msg.content}
              {msg.toolResult && (
                <div className="mt-3 pt-3 border-t border-[#2A2D3E]">
                  {renderToolResult(msg.toolResult)}
                </div>
              )}
            </div>
            <span className="text-[9px] font-bold text-[#5C6080] uppercase tracking-widest mt-1.5 px-1">
              {msg.role === "user" ? "You" : "Atelier"} ·{" "}
              {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        ))}

        {isLoading && (
          <div className="flex flex-col items-start">
            <div className="px-4 py-3 bg-[#1A1D2B] border border-[#2A2D3E] rounded-2xl rounded-bl-sm">
              <div className="flex gap-1.5 items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-[#F05722] animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#F05722] animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-[#F05722] animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="shrink-0 border-t border-[#2A2D3E] bg-[#0D0F1A] px-6 py-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-end gap-2 bg-[#1A1D2B] border border-[#2A2D3E] rounded-2xl px-4 py-3 focus-within:border-[#363A52] transition-colors">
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
              className="flex-1 bg-transparent border-none text-sm text-[#F0F2FA] placeholder:text-[#5C6080] focus:outline-none resize-none leading-relaxed max-h-[120px] overflow-y-auto"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all",
                input.trim() && !isLoading
                  ? "bg-[#F05722] text-white hover:bg-[#d94e1e]"
                  : "bg-[#212436] text-[#5C6080] cursor-not-allowed"
              )}
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex items-center gap-4 mt-2.5 px-1">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#5C6080]" />
              <span className="text-[9px] font-bold uppercase tracking-widest text-[#5C6080]">
                Powered by Gemma 3
              </span>
            </div>
            <span className="text-[#363A52]">·</span>
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#5C6080]">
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
    <div className="bg-[#212436] border border-[#363A52] rounded-xl p-3 flex flex-col gap-2 mt-1">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[9px] font-black uppercase tracking-widest text-[#5C6080] mb-1">
            {entityType}
          </p>
          <p className="text-xs font-bold text-[#F0F2FA]">
            {data?.name || data?.title || data?.location || "New Entry"}
          </p>
        </div>
        <span className="text-[8px] font-black uppercase tracking-widest px-2 py-1 bg-[#0D0F1A] border border-[#2A2D3E] text-[#9498B8] rounded">
          Active
        </span>
      </div>
      {path && (
        <Link
          href={path}
          className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#F05722] hover:opacity-70 transition-opacity mt-1 group"
        >
          View Record
          <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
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
