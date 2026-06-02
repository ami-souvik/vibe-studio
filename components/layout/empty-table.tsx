import { Ghost, Plus } from "lucide-react";
import { Button } from "shared";

interface EmptyTableProps {
  label: string;
  onAction?: () => void;
}

export function EmptyTable({ label, onAction }: EmptyTableProps) {
  const lastWord = label.split(" ").slice(-1)[0] || label;

  return (
    <div className="flex flex-col items-center justify-center py-20 bg-[#1A1D2B]/30 rounded-2xl border border-dashed border-[#363A52]">
      <div className="w-16 h-16 bg-[#1A1D2B] rounded-2xl flex items-center justify-center shadow-sm mb-6">
        <Ghost className="w-8 h-8 text-[#5C6080]" />
      </div>
      <h3 className="text-2xl font-bold font-serif text-[#F0F2FA] mb-2">Quiet in here...</h3>
      <p className="text-[#9498B8] mb-8 max-w-sm text-center px-4">
        You haven&apos;t created any agents yet. Let&apos;s build something amazing together.
      </p>
      <Button onClick={onAction}>
        <Plus className="w-3 h-3" />
        New {lastWord.toLowerCase()}
      </Button>
    </div>
  );
}
