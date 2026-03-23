"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { siteVisitSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input, Select, Checkbox, Textarea, Card, CardHeader, CardTitle, CardContent } from "@/components/ui/core";
import { Label } from "@/components/ui/label";
import { Plus, Trash, Loader2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function SiteVisitForm({ leadId, initialData }: { leadId: string; initialData?: any }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const {
        register,
        control,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(siteVisitSchema),
        defaultValues: initialData || {
            leadId,
            propertyInfo: { type: "flat", bhk: 2, area: 1000, location: "" },
            measurements: [{ room: "Living Room", dimensions: "" }],
            requirements: [{ room: "Living Room", wardrobe: false, kitchen: false, ceiling: false, lighting: false }],
            preferences: { style: "Modern", colors: [], materials: [] },
            budget: { min: 500000, max: 1000000 },
            timeline: "3 months",
            notes: "",
        },
    });

    const { fields: measurementFields, append: appendMeasurement, remove: removeMeasurement } = useFieldArray({
        control,
        name: "measurements",
    });

    const { fields: requirementFields, append: appendRequirement, remove: removeRequirement } = useFieldArray({
        control,
        name: "requirements",
    });

    const onSubmit = async (data: any) => {
        setLoading(true);
        try {
            const res = await fetch("/api/site-visit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            if (res.ok) {
                const result = await res.json();
                router.push(`/site-visit/${result.id}`);
            }
        } catch (error) {
            console.error("Submission failed", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-4xl mx-auto pb-12">
            <Card>
                <CardHeader>
                    <CardTitle>Property Info</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <Label>Property Type</Label>
                        <Select {...register("propertyInfo.type")}>
                            <option value="flat">Flat</option>
                            <option value="house">House</option>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label>BHK</Label>
                        <Input type="number" {...register("propertyInfo.bhk", { valueAsNumber: true })} />
                    </div>
                    <div className="space-y-2">
                        <Label>Area (Sq Ft)</Label>
                        <Input type="number" {...register("propertyInfo.area", { valueAsNumber: true })} />
                    </div>
                    <div className="space-y-2">
                        <Label>Location</Label>
                        <Input {...register("propertyInfo.location")} placeholder="e.g. Bandra, Mumbai" />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Measurements</CardTitle>
                    <Button type="button" variant="outline" size="sm" onClick={() => appendMeasurement({ room: "", dimensions: "" })}>
                        <Plus className="w-4 h-4 mr-2" /> Add Room
                    </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                    {measurementFields.map((field, index) => (
                        <div key={field.id} className="flex gap-4 items-end border-b pb-4 last:border-0 last:pb-0">
                            <div className="flex-1 space-y-2">
                                <Label>Room Name</Label>
                                <Input {...register(`measurements.${index}.room` as const)} placeholder="e.g. Master Bedroom" />
                            </div>
                            <div className="flex-1 space-y-2">
                                <Label>Dimensions</Label>
                                <Input {...register(`measurements.${index}.dimensions` as const)} placeholder="e.g. 12x14 ft" />
                            </div>
                            <Button type="button" variant="ghost" size="icon" onClick={() => removeMeasurement(index)}>
                                <Trash className="w-4 h-4 text-red-500" />
                            </Button>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Requirements</CardTitle>
                    <Button type="button" variant="outline" size="sm" onClick={() => appendRequirement({ room: "", wardrobe: false, kitchen: false, ceiling: false, lighting: false })}>
                        <Plus className="w-4 h-4 mr-2" /> Add Requirement
                    </Button>
                </CardHeader>
                <CardContent className="space-y-6">
                    {requirementFields.map((field, index) => (
                        <div key={field.id} className="space-y-4 border-b pb-6 last:border-0">
                            <div className="flex justify-between items-center">
                                <div className="w-1/3">
                                    <Label>Room</Label>
                                    <Input {...register(`requirements.${index}.room` as const)} placeholder="Room name" />
                                </div>
                                <Button type="button" variant="ghost" size="sm" onClick={() => removeRequirement(index)}>
                                    <Trash className="w-4 h-4" />
                                </Button>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <div className="flex items-center space-x-2">
                                    <Checkbox {...register(`requirements.${index}.wardrobe` as const)} id={`w-${index}`} />
                                    <Label htmlFor={`w-${index}`}>Wardrobe</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Checkbox {...register(`requirements.${index}.kitchen` as const)} id={`k-${index}`} />
                                    <Label htmlFor={`k-${index}`}>Kitchen</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Checkbox {...register(`requirements.${index}.ceiling` as const)} id={`c-${index}`} />
                                    <Label htmlFor={`c-${index}`}>False Ceiling</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <Checkbox {...register(`requirements.${index}.lighting` as const)} id={`l-${index}`} />
                                    <Label htmlFor={`l-${index}`}>Lighting</Label>
                                </div>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Preferences & Budget</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label>Design Style</Label>
                        <Input {...register("preferences.style")} placeholder="e.g. Contemporary, Minimalist" />
                    </div>
                    <div className="space-y-2">
                        <Label>Estimated Timeline</Label>
                        <Input {...register("timeline")} placeholder="e.g. 4-6 months" />
                    </div>
                    <div className="space-y-2">
                        <Label>Min Budget ($)</Label>
                        <Input type="number" {...register("budget.min", { valueAsNumber: true })} />
                    </div>
                    <div className="space-y-2">
                        <Label>Max Budget ($)</Label>
                        <Input type="number" {...register("budget.max", { valueAsNumber: true })} />
                    </div>
                    <div className="col-span-full space-y-2">
                        <Label>Additional Notes</Label>
                        <Textarea {...register("notes")} placeholder="Any other specific client requests..." />
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end gap-4">
                <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                <Button type="submit" disabled={loading}>
                    {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Submit Site Visit
                </Button>
            </div>
        </form>
    );
}
