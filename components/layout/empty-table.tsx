import { Ghost, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyTableProps {
  label: string;
  onAction?: () => void;
}

export function EmptyTable({ label, onAction }: EmptyTableProps) {
  const lastWord = label.split(" ").slice(-1)[0] || label;

  return (
    <div className="flex flex-col items-center justify-center py-20 bg-stone-50/30 rounded-[32px] border border-dashed border-stone-200">
      <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-6">
        <Ghost className="w-8 h-8 text-stone-300" />
      </div>
      <h3 className="text-2xl font-bold font-serif text-stone-900 mb-2">Quiet in here...</h3>
      <p className="text-stone-500 mb-8 max-w-sm text-center px-4">
        You haven&apos;t created any agents yet. Let&apos;s build something amazing together.
      </p>
      <Button onClick={onAction}>
        <Plus className="w-3 h-3" />
        New {lastWord.toLowerCase()}
      </Button>
    </div>
  );
}
