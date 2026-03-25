"use client";

import { useState, useRef, useEffect } from "react";
import {
    Send,
    Sparkles,
    X,
    MessageSquare,
    ChevronRight,
    Command,
    History,
    Mic,
    Paperclip,
    ExternalLink,
    Wrench,
    ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/core";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface Message {
    id: string;
    role: "user" | "assistant";
    content: string;
    timestamp: Date;
    toolCall?: { name: string; arguments: string; status: 'executing' | 'success' | 'failed' };
    toolResult?: any;
}

export function AgenticChatPanel() {
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            fetchMessages();
        }
    }, [isOpen]);

    const fetchMessages = async () => {
        try {
            const res = await fetch("/api/chat");
            const data = await res.json();
            if (Array.isArray(data)) {
                setMessages(data.map(m => ({ ...m, timestamp: new Date(m.timestamp) })));
            }
        } catch (e) { console.error(e); }
    };

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isOpen, isLoading]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;

        const userMsg: Message = {
            id: Date.now().toString(),
            role: "user",
            content: input,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setInput("");
        setIsLoading(true);

        try {
            const res = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ content: userMsg.content })
            });
            const assistantMsg = await res.json();
            setMessages(prev => [...prev, {
                ...assistantMsg,
                timestamp: new Date(assistantMsg.timestamp)
            }]);
        } catch (e) {
            console.error(e);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) {
        return (
            <Button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-8 right-8 h-14 w-14 rounded-none bg-slate-900 border-2 border-slate-900 text-white shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] hover:translate-y-[-2px] hover:translate-x-[-2px] hover:shadow-[10px_10px_0px_0px_rgba(0,0,0,0.1)] transition-all z-50 group"
            >
                <MessageSquare className="h-6 w-6 group-hover:scale-110 transition-transform" />
            </Button>
        );
    }

    return (
        <div
            className={cn(
                "fixed z-[60] bg-[#F8F5F2] flex flex-col transition-all duration-300 overflow-hidden",
                // Mobile: Full screen
                "inset-0 w-full h-full border-0",
                // Desktop: Floating panel
                "md:inset-auto md:bottom-8 md:right-8 md:h-[600px] md:w-[400px] md:border-4 md:border-slate-900 md:shadow-[12px_12px_0px_0px_rgba(0,0,0,0.15)]"
            )}
        >
            {/* Header - Newspaper Masthead Style */}
            <div className="border-b-2 border-slate-900 p-4 flex items-center justify-between bg-white shrink-0">
                <div className="flex items-center gap-3">
                    <div className="bg-slate-900 p-1">
                        <Command className="h-4 w-4 text-white" />
                    </div>
                    <div>
                        <h3 className="font-serif font-black text-sm uppercase tracking-tighter leading-none">The Atelier Assistant</h3>
                        <p className="text-[9px] font-bold uppercase tracking-widest text-slate-400 mt-1 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Agent Intelligence Active
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-red-50 hover:text-red-500 rounded-none shrink-0" onClick={() => setIsOpen(false)}>
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Chat History */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-slate-200"
            >
                {messages.map((msg) => (
                    <div key={msg.id} className={cn(
                        "flex flex-col max-w-[85%]",
                        msg.role === "user" ? "ml-auto items-end" : "items-start"
                    )}>
                        <div className={cn(
                            "p-4 text-sm leading-relaxed",
                            msg.role === "user"
                                ? "bg-slate-900 text-white font-medium"
                                : "bg-white border-2 border-slate-900 text-slate-800 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)]"
                        )}>
                            {msg.toolCall && (
                                <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-100">
                                    <Wrench className="w-3 h-3 text-slate-400" />
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                                        Tool: {msg.toolCall.name.replace(/_/g, ' ')}
                                    </span>
                                    <Badge variant="outline" className="text-[8px] h-4 px-1 rounded-none border-green-200 text-green-600 bg-green-50">Executed</Badge>
                                </div>
                            )}
                            {msg.content}

                            {msg.toolResult && (
                                <div className="mt-4 pt-3 border-t border-slate-100">
                                    {renderToolResult(msg.toolResult)}
                                </div>
                            )}
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2 px-1">
                            {msg.role === "user" ? "Client" : "Atelier"} • {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex flex-col items-start max-w-[85%] pb-4">
                        <div className="p-4 bg-white border-2 border-slate-900 text-slate-400 italic text-xs animate-pulse shadow-[4px_4px_0px_0px_rgba(0,0,0,0.05)]">
                            Atelier is drafting a response...
                        </div>
                    </div>
                )}
            </div>

            {/* Footer / Input Area */}
            <div className="bg-white border-t-2 border-slate-900">
                <div className="relative group">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSend();
                            }
                        }}
                        placeholder="Type a command or ask a question..."
                        className="w-full min-h-[100px] p-2 pr-12 text-sm bg-slate-50 border-2 border-slate-200 focus:border-slate-900 focus:ring-0 transition-all font-serif resize-none"
                    />
                    <div className="absolute bottom-4 right-2 flex flex-col gap-2">
                        <Button
                            onClick={handleSend}
                            className="py-2.5 px-1.5 bg-slate-900 text-white border-2 border-slate-900 hover:bg-white hover:text-slate-900">
                            <Send className="h-3 w-3" />
                        </Button>
                    </div>
                </div>
                <div className="flex gap-4 mt-2 mb-3 px-4">
                    <div className="flex items-center gap-1.5">
                        <Sparkles className="w-3 h-3 text-slate-300" />
                        <span className="text-[9px] font-bold uppercase tracking-widest text-slate-300">Generative Draft</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <History className="w-3 h-3 text-slate-300" />
                        <span className="text-[9px] font-bold uppercase tracking-widest text-slate-300">Archival Context</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

function renderToolResult(result: any) {
    if (!result.data) return null;
    const { entityType, entityId, data } = result;

    let path = "";
    let label = "View Record";

    if (entityType === 'lead') path = `/leads/${entityId}`;
    else if (entityType === 'project') path = `/projects/${entityId}`;
    else if (entityType === 'site-visit') path = `/leads/${data.leadId}`; // Context for site visits

    return (
        <div className="bg-slate-50 border border-slate-200 p-3 flex flex-col gap-2">
            <div className="flex justify-between items-start">
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">{entityType}</p>
                    <p className="text-xs font-bold text-slate-900">{data.name || data.title || data.location || "New Entry"}</p>
                </div>
                <Badge className="bg-slate-900 text-white text-[8px] rounded-none">Active</Badge>
            </div>

            <Link href={path} className="flex items-center justify-between group/link mt-1">
                <span className="text-[10px] font-bold uppercase text-slate-900 border-b border-slate-900">{label}</span>
                <ArrowRight className="w-3 h-3 group-hover/link:translate-x-1 transition-transform" />
            </Link>
        </div>
    );
}
