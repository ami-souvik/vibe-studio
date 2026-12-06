import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@polaris-frame/ui";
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
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Task Attachments</DialogTitle>
          <DialogDescription>{task.title}</DialogDescription>
        </DialogHeader>
        <DocumentSection
          documents={task.documents || []}
          onUpdate={async (docs) => await onUpdate(task.id, docs)}
        />
      </DialogContent>
    </Dialog>
  );
}
