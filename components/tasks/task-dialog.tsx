"use client";

import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { taskSchema } from "@/lib/validations";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/core";
import { Label } from "@/components/ui/label";
import { Plus, Trash, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function TaskDialog({
    open,
    onOpenChange,
    entityId,
    entityType,
    onSuccess,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    entityId: string;
    entityType: "lead" | "project";
    onSuccess?: () => void;
}) {
    const [loading, setLoading] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(taskSchema),
        defaultValues: {
            entityId,
            entityType,
            title: "",
            dueDate: new Date().toISOString().split("T")[0],
            assigned_to: "current-user",
            status: "open",
            subtasks: [],
            notes: "",
        },
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "subtasks" as any,
    });

    const onSubmit = async (data: any) => {
        setLoading(true);
        try {
            const res = await fetch("/api/tasks", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            if (res.ok) {
                toast.success("Execution task initialized");
                onOpenChange(false);
                reset();
                onSuccess?.();
            } else {
                toast.error("Failed to commit task");
            }
        } catch (error) {
            toast.error("Process error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-xl rounded-none border-2 border-slate-900 shadow-none bg-white p-0 overflow-hidden">
                <DialogHeader className="p-6 bg-slate-900 text-white">
                    <DialogTitle className="text-xl font-bold uppercase tracking-widest flex items-center gap-2">
                        <Plus className="w-5 h-5 opacity-50" />
                        Initialize Execution Task
                    </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-6">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                Target Objective
                            </Label>
                            <Input
                                {...register("title")}
                                placeholder="e.g. Electrical Layout Implementation"
                                className="h-12 rounded-none border-slate-200 focus:border-slate-900 transition-colors"
                                required
                            />
                            {errors.title && <p className="text-[10px] text-red-500 font-bold">{errors.title.message as string}</p>}
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                    Target Completion Date
                                </Label>
                                <Input
                                    type="date"
                                    {...register("dueDate")}
                                    className="h-12 rounded-none border-slate-200"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                    Strategic Monitor
                                </Label>
                                <Select {...register("assigned_to")} className="h-12 rounded-none border-slate-200 text-xs">
                                    <option value="current-user">Self (Current Supervisor)</option>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-4 pt-2">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                    Operational workflow steps
                                </Label>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => append({ title: "", status: "open" })}
                                    className="h-6 text-[9px] font-black uppercase tracking-widest text-primary px-2"
                                >
                                    <Plus className="w-3 h-3 mr-1" /> Add Phase
                                </Button>
                            </div>
                            <div className="space-y-3 max-h-[180px] overflow-y-auto pr-2 styled-scrollbar">
                                {fields.length === 0 && (
                                    <div className="text-center py-4 border border-dashed border-slate-200 text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-slate-50/50">
                                        No granular steps defined
                                    </div>
                                )}
                                {fields.map((field: any, index: number) => (
                                    <div key={field.id} className="flex gap-2 group animate-in fade-in slide-in-from-top-2 duration-300">
                                        <Input
                                            {...register(`subtasks.${index}.title` as const)}
                                            placeholder={`Step ${index + 1}...`}
                                            className="h-10 rounded-none border-slate-200 focus:border-slate-900 text-sm"
                                        />
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => remove(index)}
                                            className="h-10 w-10 text-slate-200 hover:text-red-500 hover:bg-red-50 transition-colors"
                                        >
                                            <Trash className="w-4 h-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                Technical Narrative / Constraint
                            </Label>
                            <Textarea
                                {...register("notes")}
                                placeholder="Documentation regarding methodology or blocking issues..."
                                className="min-h-[100px] rounded-none border-slate-200 focus:border-slate-900 resize-none text-sm"
                            />
                        </div>
                    </div>

                    <DialogFooter className="border-t border-slate-100 pt-6">
                        <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} className="rounded-none border-2 border-transparent">
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading} className="rounded-none bg-slate-900 text-white font-bold uppercase px-10 hover:bg-slate-800 transition-all h-12 shadow-md">
                            {loading ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            ) : (
                                <Plus className="w-4 h-4 mr-2" />
                            )}
                            Commit Execution Task
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
