import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyTableProps {
  label: string;
  onAction?: () => void;
}

export function EmptyTable({ label, onAction }: EmptyTableProps) {
  const lastWord = label.split(" ").slice(-1)[0] || label;

  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center animate-in fade-in zoom-in duration-500 w-full overflow-hidden">
      {/* Concentric Circles Icon */}
      <div className="relative mb-10 w-40 h-40 flex items-center justify-center shrink-0">
        <div className="absolute inset-0 rounded-[48px] border border-slate-100 scale-100 opacity-20" />
        <div className="absolute inset-4 rounded-[40px] border border-slate-100 scale-100 opacity-40" />
        <div className="absolute inset-8 rounded-[32px] border border-slate-200/50 scale-100 opacity-60" />
        <div className="relative w-16 h-16 bg-white border border-slate-200 rounded-[24px] shadow-sm flex items-center justify-center overflow-hidden group">
          <Plus className="relative w-8 h-8 text-zinc-900" strokeWidth={1.5} />
        </div>
      </div>

      {/* Text Content */}
      <div className="max-w-md space-y-4 mb-10">
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-[#111827]">
          Oops! There&apos;s nothing here...
        </h3>
        <p className="text-zinc-500 text-base md:text-lg leading-relaxed px-4">
          There is nothing here to view right now, please add
          <span className="font-semibold text-zinc-900 px-1.5 whitespace-nowrap lowercase">
            new {lastWord}
          </span>
          data to get started.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center">
        <Button onClick={onAction}>
          <Plus className="w-3 h-3" />
          New {lastWord.toLowerCase()}
        </Button>
      </div>
    </div>
  );
}
