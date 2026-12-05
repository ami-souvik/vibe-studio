"use client";

import { toolDefinitions, type ToolSchema } from "@/lib/agent/tool-schemas";
import {
  Badge,
  Button,
  Card,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  PageLayout,
} from "@polaris-frame/ui";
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

function CopyButton({ schema, label = "Copy" }: { schema: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(schema);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleCopy}>
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-[#166534]" />
          <span className="text-[#166534]">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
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
      <DialogContent className="max-w-3xl">
        <DialogHeader className="flex-row items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-black/8 bg-[#f7f7f7] p-2 text-[#616161]">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <DialogTitle>{formatToolName(tool.name)}</DialogTitle>
              <p className="m-0 font-mono text-xs text-[#616161]">OpenAI function schema</p>
            </div>
          </div>
          <CopyButton schema={schema} label="Copy Schema" />
        </DialogHeader>
        <pre className="max-h-[65vh] overflow-auto whitespace-pre rounded-xl border border-black/8 bg-[#f7f7f7] p-4 font-mono text-xs leading-relaxed text-[#101010]">
          {schema}
        </pre>
      </DialogContent>
    </Dialog>
  );
}

function ToolCard({ tool, required }: { tool: ToolSchema; required: string[] }) {
  const props = tool.parameters.properties as Record<string, Record<string, unknown>>;
  const entries = Object.entries(props);
  const schema = toOpenAISchema(tool);
  const [schemaOpen, setSchemaOpen] = useState(false);

  return (
    <>
      <Card padded={false} className="flex flex-col overflow-hidden">
        <div className="flex items-start justify-between gap-3 border-b border-black/8 p-4">
          <div className="flex items-center gap-3">
            <div className="shrink-0 rounded-lg border border-black/8 bg-[#f7f7f7] p-2 text-[#616161]">
              <Zap className="h-3.5 w-3.5" />
            </div>
            <div>
              <h3 className="m-0 text-sm font-semibold text-[#101010]">{tool.name}</h3>
              <p className="m-0 mt-0.5 font-mono text-[11px] text-[#616161]">
                {formatToolName(tool.name)}
              </p>
            </div>
          </div>
          <Badge tone="success">Active</Badge>
        </div>

        <div className="border-b border-black/8 px-4 py-3">
          <p className="m-0 text-xs leading-relaxed text-[#616161]">{tool.description}</p>
        </div>

        <div className="flex-1 p-4">
          <p className="m-0 mb-3 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#616161]">
            <ChevronRight className="h-3 w-3" />
            Parameters
          </p>
          <div className="space-y-2.5">
            {entries.map(([name, prop]) => {
              const isRequired = required.includes(name);
              return (
                <div key={name} className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <code className="font-mono text-xs font-semibold text-[#101010]">{name}</code>
                      <span className="text-[#8a8a8a]">·</span>
                      <span className="font-mono text-[11px] text-[#0d5c82]">
                        {getParamType(prop)}
                      </span>
                    </div>
                    {typeof prop.description === "string" && (
                      <p className="m-0 mt-0.5 text-[11px] leading-snug text-[#616161]">
                        {prop.description}
                      </p>
                    )}
                  </div>
                  <Badge tone={isRequired ? "info" : "neutral"}>
                    {isRequired ? "required" : "optional"}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-1 border-t border-black/8 bg-[#fafafa] px-3 py-2">
          <Button variant="ghost" size="sm" onClick={() => setSchemaOpen(true)}>
            <Eye className="h-3.5 w-3.5" />
            View
          </Button>
          <CopyButton schema={schema} />
        </div>
      </Card>

      <SchemaDialog tool={tool} open={schemaOpen} onClose={() => setSchemaOpen(false)} />
    </>
  );
}

export default function ToolsPage() {
  return (
    <PageLayout
      title="Agent Tools"
      description="LLM tool calls configured for the Atelier Assistant. Use the chat panel to trigger these actions."
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {toolDefinitions.map((tool) => (
          <ToolCard key={tool.name} tool={tool} required={tool.parameters.required ?? []} />
        ))}
      </div>
    </PageLayout>
  );
}
