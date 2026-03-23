"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { quotationSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, Input, Select } from "@/components/ui/core";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Plus, Trash, Calculator, Loader2 } from "lucide-react";

export default function NewQuotationPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const projectId = searchParams.get("projectId");
    const [loading, setLoading] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        watch,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(quotationSchema),
        defaultValues: {
            projectId: projectId || "",
            version: 1,
            lineItems: [
                { room: "Living Room", item: "Sofa Set", material: "Leather", cost: 1200 },
                { room: "Living Room", item: "TV Console", material: "Oak Wood", cost: 800 }
            ],
            total: 2000,
        },
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "lineItems",
    });

    const watchLineItems = watch("lineItems");
    const calculateTotal = () => {
        return watchLineItems.reduce((acc, item) => acc + (Number(item.cost) || 0), 0);
    };

    const onSubmit = async (data: any) => {
        setLoading(true);
        try {
            const res = await fetch("/api/quotation", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...data, total: calculateTotal() }),
            });
            if (res.ok) {
                router.push("/quotation");
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-32">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Generate Quotation</h1>
                <p className="text-slate-500 mt-1">Itemized cost breakdown for Project: {projectId || "Global"}</p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <CardTitle className="text-xl">Line Items (Room-wise)</CardTitle>
                        <div className="flex gap-2">
                            <Button type="button" variant="outline" size="sm" onClick={() => append({ room: "Room", item: "Item", material: "Standard", cost: 0 })}>
                                <Plus className="w-4 h-4 mr-2" /> Add Item
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Room</TableHead>
                                    <TableHead>Execution Item</TableHead>
                                    <TableHead>Main Material</TableHead>
                                    <TableHead className="w-[150px]">Cost ($)</TableHead>
                                    <TableHead className="w-[50px]"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {fields.map((field, index) => (
                                    <TableRow key={field.id} className="group">
                                        <TableCell className="p-2">
                                            <Input {...register(`lineItems.${index}.room` as const)} placeholder="e.g. Living Room" className="border-none shadow-none focus-visible:ring-0 group-hover:bg-slate-50" />
                                        </TableCell>
                                        <TableCell className="p-2">
                                            <Input {...register(`lineItems.${index}.item` as const)} placeholder="e.g. Dining Table" className="border-none shadow-none focus-visible:ring-0 group-hover:bg-slate-50" />
                                        </TableCell>
                                        <TableCell className="p-2">
                                            <Input {...register(`lineItems.${index}.material` as const)} placeholder="e.g. Wood" className="border-none shadow-none focus-visible:ring-0 group-hover:bg-slate-50" />
                                        </TableCell>
                                        <TableCell className="p-2">
                                            <Input type="number" {...register(`lineItems.${index}.cost` as const, { valueAsNumber: true })} className="border-none shadow-none focus-visible:ring-0 group-hover:bg-slate-50 font-bold" />
                                        </TableCell>
                                        <TableCell className="p-2">
                                            <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                                                <Trash className="w-4 h-4 text-slate-300 hover:text-red-500" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>

                <Card className="bg-slate-900 text-white overflow-hidden border-none max-w-sm ml-auto shadow-2xl">
                    <CardHeader className="bg-white/10 p-4 border-b border-white/10 flex flex-row items-center gap-2">
                        <Calculator className="w-4 h-4" />
                        <CardTitle className="text-sm font-bold uppercase tracking-widest">Financial Summary</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                        <div className="flex justify-between items-center text-sm opacity-60">
                            <span>Subtotal</span>
                            <span>${calculateTotal().toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between items-center text-sm opacity-60">
                            <span>Tax (GST/VAT)</span>
                            <span>$0.00</span>
                        </div>
                        <div className="flex justify-between items-center border-t border-white/20 pt-4">
                            <span className="text-lg font-bold">Grand Total</span>
                            <span className="text-3xl font-black">${calculateTotal().toLocaleString()}</span>
                        </div>

                        <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/20" disabled={loading}>
                            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Finalize Quotation
                        </Button>
                    </CardContent>
                </Card>
            </form>
        </div>
    );
}
