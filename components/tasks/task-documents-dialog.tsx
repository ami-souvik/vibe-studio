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
      <DialogContent className="sm:max-w-[600px] border-none rounded-none p-0 overflow-hidden">
        <DialogHeader className="bg-slate-900 px-6 py-6 border-b border-slate-800">
          <DialogTitle className="text-xl font-serif text-white flex items-center gap-2">
            Task Attachments
          </DialogTitle>
          <DialogDescription className="text-[#9498B8] text-xs font-bold uppercase tracking-widest mt-2">
            {task.title}
          </DialogDescription>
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
