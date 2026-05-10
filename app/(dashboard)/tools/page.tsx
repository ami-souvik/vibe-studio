"use client";

import { toolDefinitions, type ToolSchema } from "@/lib/agent/tool-schemas";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Zap, ChevronRight, Copy, Eye, Check } from "lucide-react";
import { useState } from "react";

function formatToolName(name: string) {
  return name
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function getParamType(prop: Record<string, unknown>): string {
  if (prop.type === "array") return "array";
  if (prop.enum) return (prop.enum as string[]).join(" | ");
  return (prop.type as string) ?? "string";
}

function toOpenAISchema(tool: ToolSchema): string {
  return JSON.stringify(
    {
      type: "function",
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters,
      },
    },
    null,
    2
  );
}

function CopyButton({ schema }: { schema: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(schema);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleCopy}
      className="h-7 px-2 rounded-none text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900 hover:bg-slate-50 gap-1.5"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-green-500" />
          <span className="text-green-600">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          Copy
        </>
      )}
    </Button>
  );
}

function SchemaDialog({ tool }: { tool: ToolSchema }) {
  const schema = toOpenAISchema(tool);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 px-2 rounded-none text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-900 hover:bg-slate-50 gap-1.5"
        >
          <Eye className="h-3 w-3" />
          View
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl rounded-none border-2 border-slate-900 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] p-0">
        <DialogHeader className="px-5 pt-5 pb-4 border-b-2 border-slate-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-slate-900 p-1.5">
                <Zap className="h-3.5 w-3.5 text-white" />
              </div>
              <div>
                <DialogTitle className="font-black text-[13px] uppercase tracking-widest text-slate-900 leading-none">
                  {formatToolName(tool.name)}
                </DialogTitle>
                <p className="text-[10px] font-mono text-slate-400 mt-1">OpenAI function schema</p>
              </div>
            </div>
            <CopyButton schema={schema} />
          </div>
        </DialogHeader>
        <div className="p-5">
          <pre className="bg-slate-950 text-green-400 text-[11px] font-mono leading-relaxed p-5 overflow-x-auto rounded-sm max-h-[60vh] overflow-y-auto">
            {schema}
          </pre>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ToolCard({ tool, required }: { tool: ToolSchema; required: string[] }) {
  const props = tool.parameters.properties as Record<string, Record<string, unknown>>;
  const entries = Object.entries(props);
  const schema = toOpenAISchema(tool);

  return (
    <div className="border-2 border-slate-900 bg-white shadow-[6px_6px_0px_0px_rgba(0,0,0,0.08)] flex flex-col">
      {/* Card header */}
      <div className="border-b-2 border-slate-900 p-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 p-1.5 shrink-0">
            <Zap className="h-3.5 w-3.5 text-white" />
          </div>
          <div>
            <h3 className="font-black text-[13px] uppercase tracking-widest text-slate-900 leading-none">
              {formatToolName(tool.name)}
            </h3>
            <p className="text-[10px] font-mono text-slate-400 mt-1">{tool.name}</p>
          </div>
        </div>
        <Badge className="bg-green-50 text-green-700 border border-green-200 text-[9px] font-bold uppercase tracking-widest rounded-none shrink-0 px-2 py-1">
          Active
        </Badge>
      </div>

      {/* Description */}
      <div className="px-4 py-3 border-b border-slate-100">
        <p className="text-[12px] text-slate-600 leading-relaxed">{tool.description}</p>
      </div>

      {/* Parameters */}
      <div className="p-4 flex-1">
        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
          <ChevronRight className="h-3 w-3" />
          Parameters
        </p>
        <div className="space-y-2">
          {entries.map(([name, prop]) => {
            const isRequired = required.includes(name);
            return (
              <div key={name} className="flex items-start gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <code className="font-mono font-bold text-slate-900 shrink-0">{name}</code>
                  <span className="text-slate-300">·</span>
                  <span className="text-slate-400 font-mono text-[10px] shrink-0">
                    {getParamType(prop)}
                  </span>
                  {typeof prop.description === "string" && (
                    <>
                      <span className="text-slate-200">·</span>
                      <span className="text-slate-500 truncate text-[10px]">
                        {prop.description}
                      </span>
                    </>
                  )}
                </div>
                <Badge
                  variant="outline"
                  className={`text-[8px] rounded-none px-1.5 shrink-0 ${
                    isRequired
                      ? "border-slate-900 text-slate-900 bg-slate-50"
                      : "border-slate-200 text-slate-400"
                  }`}
                >
                  {isRequired ? "required" : "optional"}
                </Badge>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer actions */}
      <div className="border-t-2 border-slate-100 px-3 py-2 flex items-center gap-1">
        <SchemaDialog tool={tool} />
        <div className="w-px h-4 bg-slate-100" />
        <CopyButton schema={schema} />
      </div>
    </div>
  );
}

export default function ToolsPage() {
  return (
    <div>
      <PageHeader
        title="Agent Tools"
        description="LLM tool calls configured for the Atelier Assistant. Use the chat panel to trigger these actions."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {toolDefinitions.map((tool) => (
          <ToolCard key={tool.name} tool={tool} required={tool.parameters.required ?? []} />
        ))}
      </div>
    </div>
  );
}
