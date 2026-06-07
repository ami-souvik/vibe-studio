import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { DocumentSection } from "@/components/documents/document-section";
import { Task, DocumentItem } from "@/types";

interface TaskDocumentsDialogProps {
  task: Task | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onUpdate: (taskId: string, documents: DocumentItem[]) => Promise<void>;
}

export function TaskDocumentsDialog({
  task,
  open,
  onOpenChange,
  onUpdate,
}: TaskDocumentsDialogProps) {
  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] p-0 overflow-hidden">
        <DialogHeader className="px-6 py-5 border-b border-[#2A2D3E] bg-[#212436]">
          <DialogTitle>Task Attachments</DialogTitle>
          <DialogDescription>{task.title}</DialogDescription>
        </DialogHeader>
        <div className="bg-[#1A1D2B]">
          <DocumentSection
            documents={task.documents || []}
            onUpdate={async (docs) => await onUpdate(task.id, docs)}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
