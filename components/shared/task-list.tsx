"use client";

import { useEffect, useState } from "react";
import { Task } from "@/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, Input, Checkbox } from "@/components/ui/core";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, Clock, Plus, Loader2 } from "lucide-react";

export function TaskList({ entityId, entityType }: { entityId: string, entityType: 'lead' | 'project' }) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [newTaskTitle, setNewTaskTitle] = useState("");
    const [isAdding, setIsAdding] = useState(false);

    const fetchTasks = async () => {
        try {
            const res = await fetch(`/api/tasks?entityId=${entityId}&entityType=${entityType}`);
            const data = await res.json();
            setTasks(Array.isArray(data) ? data : []);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [entityId, entityType]);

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
                    assigned_to: "current-user", // Placeholder
                    dueDate: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
                    status: "open",
                    subtasks: []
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

    if (loading) return <div>Loading tasks...</div>;

    return (
        <Card className="border-none shadow-none bg-transparent">
            <CardHeader className="px-0 flex flex-row items-center justify-between">
                <CardTitle className="text-xl">Tasks & Follow-ups</CardTitle>
                <Badge variant="secondary">{tasks.length} Total</Badge>
            </CardHeader>
            <CardContent className="px-0 space-y-4">
                <div className="flex gap-2">
                    <Input
                        placeholder="Add a new task..."
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addTask()}
                    />
                    <Button onClick={addTask} disabled={isAdding || !newTaskTitle}>
                        {isAdding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    </Button>
                </div>

                <div className="space-y-2">
                    {tasks.length === 0 && <p className="text-sm text-slate-400 py-4 text-center">No tasks assigned yet.</p>}
                    {tasks.map((task) => (
                        <div key={task.id} className="flex items-center justify-between p-3 rounded-lg border bg-white group hover:border-primary/50 transition-all">
                            <div className="flex items-center gap-3">
                                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full">
                                    {task.status === 'done' ? (
                                        <CheckCircle2 className="w-5 h-5 text-green-500" />
                                    ) : (
                                        <Circle className="w-5 h-5 text-slate-300 group-hover:text-primary" />
                                    )}
                                </Button>
                                <div>
                                    <p className={`text-sm font-medium ${task.status === 'done' ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                                        {task.title}
                                    </p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <Clock className="w-3 h-3 text-slate-400" />
                                        <span className="text-[10px] text-slate-400">Due {new Date(task.dueDate).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>
                            <Badge variant={task.status === 'done' ? 'outline' : 'secondary'} className="text-[10px]">
                                {task.status}
                            </Badge>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}
