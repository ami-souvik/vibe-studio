"use client";

import { useEffect, useState, useCallback } from "react";
import { Task } from "@/types";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Skeleton,
} from "@polaris-frame/ui";
import { CheckCircle2, Circle, Clock, Plus, Loader2 } from "lucide-react";

export function TaskList({
  entityId,
  entityType,
}: {
  entityId: string;
  entityType: "lead" | "project";
}) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch(`/api/tasks?entityId=${entityId}&entityType=${entityType}`);
      const data = await res.json();
      setTasks(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [entityId, entityType]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = async () => {
    if (!newTaskTitle) return;
    setIsAdding(true);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTaskTitle,
          entityId,
          entityType,
          assigned_to: "current-user",
          dueDate: new Date(Date.now() + 86400000).toISOString(),
          status: "open",
          subtasks: [],
        }),
      });
      if (res.ok) {
        setNewTaskTitle("");
        fetchTasks();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAdding(false);
    }
  };

  if (loading)
    return (
      <div className="space-y-2 p-1">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-10 w-full rounded-xl" />
        ))}
      </div>
    );

  return (
    <Card padded={false}>
      <CardHeader>
        <CardTitle>Tasks &amp; Follow-ups</CardTitle>
        <Badge tone="neutral">{tasks.length} Total</Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Add a new task..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
          />
          <Button variant="primary" onClick={addTask} disabled={isAdding || !newTaskTitle}>
            {isAdding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          </Button>
        </div>

        <div className="space-y-2">
          {tasks.length === 0 && (
            <p className="py-4 text-center text-xs text-[#616161]">No tasks assigned yet.</p>
          )}
          {tasks.map((task) => (
            <div
              key={task.id}
              className="group flex items-center justify-between rounded-lg border border-black/8 bg-[#fafafa] p-3 transition-colors hover:bg-[#f2f2f2]"
            >
              <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" className="h-7 w-7 rounded-full px-0">
                  {task.status === "done" ? (
                    <CheckCircle2 className="h-4 w-4 text-[#166534]" />
                  ) : (
                    <Circle className="h-4 w-4 text-[#616161]" />
                  )}
                </Button>
                <div>
                  <p
                    className={`m-0 text-[13px] font-medium ${
                      task.status === "done" ? "text-[#8a8a8a] line-through" : "text-[#101010]"
                    }`}
                  >
                    {task.title}
                  </p>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <Clock className="h-3 w-3 text-[#8a8a8a]" />
                    <span className="text-[11px] text-[#616161]">
                      Due {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>
              <Badge tone={task.status === "done" ? "success" : "neutral"}>{task.status}</Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
