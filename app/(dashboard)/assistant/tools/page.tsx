"use client";

import { toolDefinitions, type ToolSchema } from "@/lib/agent/tool-schemas";
import { Button, PageLayout } from "@polaris-frame/ui";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Zap, ChevronRight, Copy, Eye, Check, X, ToggleLeft, ToggleRight } from "lucide-react";
import { useState, useEffect } from "react";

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

function CopyButton({ schema, label = "Copy" }: { schema: string; label?: string }) {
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
      className="h-7 px-2 text-[10px] font-bold uppercase tracking-widest text-[#9498B8] hover:text-[#F0F2FA] hover:bg-[#212436] gap-1.5"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-green-400" />
          <span className="text-green-400">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          {label}
        </>
      )}
    </Button>
  );
}

function SchemaDialog({
  tool,
  open,
  onClose,
}: {
  tool: ToolSchema;
  open: boolean;
  onClose: () => void;
}) {
  const schema = toOpenAISchema(tool);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl w-full bg-[#12141E] border border-[#2A2D3E] shadow-2xl p-0 gap-0 rounded-2xl overflow-hidden">
        <DialogHeader className="px-6 py-4 border-b border-[#2A2D3E] flex-row items-center justify-between space-y-0">
          <div className="flex items-center gap-3">
            <div className="bg-[#212436] border border-[#363A52] p-1.5 rounded-lg">
              <Zap className="h-4 w-4 text-[#9498B8]" />
            </div>
            <div>
              <DialogTitle className="text-sm font-bold text-[#F0F2FA] leading-none">
                {formatToolName(tool.name)}
              </DialogTitle>
              <p className="text-[10px] font-mono text-[#5C6080] mt-1">OpenAI function schema</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CopyButton schema={schema} label="Copy Schema" />
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-[#212436] text-[#5C6080] hover:text-[#F0F2FA] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </DialogHeader>
        <div className="p-5 overflow-hidden">
          <pre className="bg-[#0D0F17] text-green-400 text-[12px] font-mono leading-relaxed p-5 rounded-xl overflow-auto max-h-[65vh] whitespace-pre">
            {schema}
          </pre>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ToolCard({
  tool,
  required,
  enabled,
  onToggle,
  saving,
}: {
  tool: ToolSchema;
  required: string[];
  enabled: boolean;
  onToggle: (name: string) => void;
  saving: boolean;
}) {
  const props = tool.parameters.properties as Record<string, Record<string, unknown>>;
  const entries = Object.entries(props);
  const schema = toOpenAISchema(tool);
  const [schemaOpen, setSchemaOpen] = useState(false);

  return (
    <>
      <div
        className={`border bg-[#1A1D2B] rounded-2xl flex flex-col overflow-hidden transition-colors ${
          enabled ? "border-[#2A2D3E] hover:border-[#363A52]" : "border-[#1E2030] opacity-60"
        }`}
      >
        {/* Card header */}
        <div className="border-b border-[#2A2D3E] p-4 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-[#212436] border border-[#363A52] p-1.5 rounded-lg shrink-0">
              <Zap className={`h-3.5 w-3.5 ${enabled ? "text-[#9498B8]" : "text-[#3A3D50]"}`} />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[#F0F2FA] leading-none">{tool.name}</h3>
              <p className="text-[10px] text-[#5C6080] mt-1 font-mono">
                {formatToolName(tool.name)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggle(tool.name)}
              disabled={saving}
              className="flex items-center gap-1.5 transition-opacity disabled:opacity-50"
              title={enabled ? "Disable tool" : "Enable tool"}
            >
              {enabled ? (
                <>
                  <ToggleRight className="h-5 w-5 text-[#F05722]" />
                  <Badge className="bg-green-500/10 text-green-400 border border-green-500/20 text-[9px] font-bold uppercase tracking-widest shrink-0 px-2 py-1 rounded-full">
                    Active
                  </Badge>
                </>
              ) : (
                <>
                  <ToggleLeft className="h-5 w-5 text-[#5C6080]" />
                  <Badge className="bg-[#212436] text-[#5C6080] border border-[#2A2D3E] text-[9px] font-bold uppercase tracking-widest shrink-0 px-2 py-1 rounded-full">
                    Disabled
                  </Badge>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Description */}
        <div className="px-4 py-3 border-b border-[#2A2D3E]">
          <p className="text-[12px] text-[#9498B8] leading-relaxed">{tool.description}</p>
        </div>

        {/* Parameters */}
        <div className="p-4 flex-1">
          <p className="text-[9px] font-bold uppercase tracking-widest text-[#5C6080] mb-3 flex items-center gap-1.5">
            <ChevronRight className="h-3 w-3" />
            Parameters
          </p>
          <div className="space-y-2.5">
            {entries.map(([name, prop]) => {
              const isRequired = required.includes(name);
              return (
                <div key={name} className="flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <code className="font-mono font-bold text-[11px] text-[#F0F2FA]">{name}</code>
                      <span className="text-[#363A52]">·</span>
                      <span className="text-[#5CA8FF] font-mono text-[10px]">
                        {getParamType(prop)}
                      </span>
                    </div>
                    {typeof prop.description === "string" && (
                      <p className="text-[10px] text-[#9498B8] mt-0.5 leading-snug">
                        {prop.description}
                      </p>
                    )}
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-[8px] shrink-0 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-widest ${
                      isRequired
                        ? "border-[#363A52] text-[#F0F2FA] bg-[#212436]"
                        : "border-[#2A2D3E] text-[#5C6080]"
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
        <div className="border-t border-[#2A2D3E] px-3 py-2 flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSchemaOpen(true)}
            className="h-7 px-2 text-[10px] font-bold uppercase tracking-widest text-[#9498B8] hover:text-[#F0F2FA] hover:bg-[#212436] gap-1.5"
          >
            <Eye className="h-3 w-3" />
            View Schema
          </Button>
          <div className="w-px h-4 bg-[#2A2D3E]" />
          <CopyButton schema={schema} />
        </div>
      </div>

      <SchemaDialog tool={tool} open={schemaOpen} onClose={() => setSchemaOpen(false)} />
    </>
  );
}

export default function AssistantToolsPage() {
  const [enabledTools, setEnabledTools] = useState<string[]>(toolDefinitions.map((t) => t.name));
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/chat/tool-prefs")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.enabledTools)) setEnabledTools(d.enabledTools);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const handleToggle = async (toolName: string) => {
    const next = enabledTools.includes(toolName)
      ? enabledTools.filter((t) => t !== toolName)
      : [...enabledTools, toolName];

    setEnabledTools(next);
    setSaving(true);
    try {
      await fetch("/api/chat/tool-prefs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabledTools: next }),
      });
    } finally {
      setSaving(false);
    }
  };

  if (!loaded) {
    return (
      <PageLayout title="Agent Tools" description="Loading tool configuration…">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {toolDefinitions.map((tool) => (
            <div
              key={tool.name}
              className="border border-[#2A2D3E] bg-[#1A1D2B] rounded-2xl h-64 animate-pulse"
            />
          ))}
        </div>
      </PageLayout>
    );
  }

  const activeCount = enabledTools.length;

  return (
    <PageLayout
      title="Agent Tools"
      description={`${activeCount} of ${toolDefinitions.length} tools active — toggle to control what the Atelier Assistant can do.`}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {toolDefinitions.map((tool) => (
          <ToolCard
            key={tool.name}
            tool={tool}
            required={tool.parameters.required ?? []}
            enabled={enabledTools.includes(tool.name)}
            onToggle={handleToggle}
            saving={saving}
          />
        ))}
      </div>
    </PageLayout>
  );
}
