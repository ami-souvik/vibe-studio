"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, X, Wrench, ArrowRight, Command, ChevronRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  toolCall?: { name: string; arguments: string; status: "executing" | "success" | "failed" };
  toolResult?: Record<string, unknown>;
}

const SUGGESTED_PROMPTS = [
  "Summarize project cost estimate",
  "Create a project task table",
  "List renovation tasks for project",
];

export function AgenticChatPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) fetchMessages();
  }, [isOpen]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isLoading]);

  const fetchMessages = async () => {
    try {
      const res = await fetch("/api/chat");
      const data = await res.json();
      if (Array.isArray(data)) {
        setMessages(
          data.map((m: Message) => ({
            id: m.id || String(Math.random()),
            role: m.role || "assistant",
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
  };

  const handleSend = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content || isLoading) return;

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
        body: JSON.stringify({ content }),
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
    <>
      {/* Backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-[55] bg-black/40 backdrop-blur-[2px] transition-opacity duration-300 md:hidden",
          isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
        onClick={() => setIsOpen(false)}
      />

      {/* FAB trigger */}
      <button
        onClick={() => setIsOpen((v) => !v)}
        className={cn(
          "fixed bottom-8 right-8 z-[65] h-14 w-14 rounded-full flex items-center justify-center",
          "bg-[#F05722] text-white shadow-[0_0_24px_rgba(240,87,34,0.4)]",
          "hover:scale-105 active:scale-95 transition-all duration-200",
          isOpen && "opacity-0 pointer-events-none"
        )}
      >
        <Sparkles className="h-5 w-5" />
      </button>

      {/* Sidebar Panel */}
      <div
        className={cn(
          "fixed top-0 right-0 h-full z-[60] flex flex-col",
          "w-full md:w-[420px]",
          "bg-[#0D0F1A] border-l border-[#2A2D3E]",
          "transition-transform duration-300 ease-in-out",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-[#1A1D2B] border-b border-[#2A2D3E] border-l-[3px] border-l-[#F05722] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#F05722]/10 border border-[#F05722]/30 flex items-center justify-center shrink-0">
              <Command className="h-3.5 w-3.5 text-[#F05722]" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-[-0.02em] text-[#F0F2FA] leading-none">
                The Atelier Assistant
              </h3>
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
                Agent Intelligence Active
              </p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="w-8 h-8 flex items-center justify-center text-[#5C6080] hover:text-[#F0F2FA] hover:bg-[#212436] rounded transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-5 space-y-5">
          {/* Empty state / welcome */}
          {messages.length === 0 && !isLoading && (
            <div className="flex flex-col items-start pt-4 space-y-6">
              <div>
                <p className="text-2xl font-black tracking-[-0.03em] text-[#F0F2FA] leading-tight">
                  Hello, Souvik
                </p>
                <p className="text-2xl font-black tracking-[-0.03em] text-[#5C6080] leading-tight">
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
                  "max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed",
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

        {/* Input Footer */}
        <div className="shrink-0 border-t border-[#2A2D3E] bg-[#0D0F1A] px-4 py-3">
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
              placeholder="Ask anything about this project…"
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
                Generative Draft
              </span>
            </div>
            <span className="text-[#363A52]">·</span>
            <span className="text-[9px] font-bold uppercase tracking-widest text-[#5C6080]">
              Enter to send
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

interface ToolResult {
  data?: {
    name?: string;
    title?: string;
    location?: string;
    leadId?: string;
    [key: string]: unknown;
  };
  entityType?: string;
  entityId?: string;
}

function renderToolResult(result: unknown) {
  const toolResult = result as ToolResult;
  if (!toolResult.data) return null;
  const { entityType, entityId, data } = toolResult;
  const dataRef = data as Record<string, string>;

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
            {dataRef.name || dataRef.title || dataRef.location || "New Entry"}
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
