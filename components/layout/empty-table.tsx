import { Ghost, Plus } from "lucide-react";
import { Button } from "@polaris-frame/ui";

interface EmptyTableProps {
  label: string;
  onAction?: () => void;
}

export function EmptyTable({ label, onAction }: EmptyTableProps) {
  const lastWord = label.split(" ").slice(-1)[0] || label;

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-black/15 bg-[#f7f7f7] py-16">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm">
        <Ghost className="h-6 w-6 text-[#8a8a8a]" />
      </div>
      <h3 className="mb-1 text-base font-semibold text-[#101010]">No {label.toLowerCase()} yet</h3>
      <p className="mb-6 max-w-sm px-4 text-center text-xs text-[#616161]">
        Get started by creating your first entry.
      </p>
      {onAction ? (
        <Button variant="primary" onClick={onAction}>
          <Plus className="h-3.5 w-3.5" />
          New {lastWord.toLowerCase()}
        </Button>
      ) : null}
    </div>
  );
}
