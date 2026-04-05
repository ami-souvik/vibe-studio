"use client";

import { useForm, useFieldArray, Resolver, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { siteVisitSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import {
  Input,
  Select,
  Textarea,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectContent,
} from "@/components/ui/core";
import { Label } from "@/components/ui/label";
import { Plus, Trash, Loader2, Ruler, ClipboardList, Info } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { parseAreaFromSpecs } from "@/lib/quotation-utils";
import { toast } from "sonner";
import { SiteVisitDraft } from "@/types";

const PRESET_OPTIONS: Record<string, string[]> = {
  Room: ["Wardrobe", "False Ceiling", "Lighting", "Custom"],
  Kitchen: ["Modular Kitchen", "Tiles", "False Ceiling", "Lighting", "Custom"],
  Bathroom: ["Tiles", "Lighting", "Custom"],
  Other: ["Civil Work", "Tiles", "Custom"],
  Custom: ["Custom"],
};

const CATEGORIES = ["Room", "Kitchen", "Bathroom", "Other", "Custom"];

interface SiteVisitFormProps {
  leadId: string;
  initialData?: Partial<SiteVisitDraft>;
}

type SiteVisitFormData = z.infer<typeof siteVisitSchema>;

export function SiteVisitForm({ leadId, initialData }: SiteVisitFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const { register, control, handleSubmit, watch, setValue } = useForm<SiteVisitFormData>({
    resolver: zodResolver(siteVisitSchema) as unknown as Resolver<SiteVisitFormData>,
    defaultValues: {
      leadId,
      propertyInfo: { type: "flat", bhk: 2, area: 1000, location: "" },
      measurements: [
        { room: "Living Room", dimensions: "", sqft: 0 },
        { room: "Kitchen", dimensions: "", sqft: 0 },
        { room: "Master Bedroom", dimensions: "", sqft: 0 },
      ],
      requirements: [
        { room: "Living Room", category: "Room" as const, options: [], notes: "" },
        { room: "Kitchen", category: "Kitchen" as const, options: [], notes: "" },
        { room: "Master Bedroom", category: "Room" as const, options: [], notes: "" },
      ],
      preferences: { style: "Modern", colors: [], materials: [] },
      timeline: "3 months",
      notes: "",
      ...initialData,
    },
  });

  const {
    fields: measurementFields,
    append: appendMeasurement,
    remove: removeMeasurement,
  } = useFieldArray({
    control,
    name: "measurements",
  });

  const {
    fields: requirementFields,
    append: appendRequirement,
    remove: removeRequirement,
  } = useFieldArray({
    control,
    name: "requirements",
  });

  const watchMeasurements = watch("measurements");
  const prevMeasurementsRef = useRef<Array<{ room: string; dimensions: string; sqft?: number }>>(
    initialData?.measurements || [
      { room: "Living Room", dimensions: "", sqft: 0 },
      { room: "Kitchen", dimensions: "", sqft: 0 },
      { room: "Master Bedroom", dimensions: "", sqft: 0 },
    ]
  );

  useEffect(() => {
    (watchMeasurements || []).forEach(
      (m: { dimensions?: string; sqft?: number }, index: number) => {
        if (m?.dimensions) {
          const calculatedSqft = parseAreaFromSpecs(m.dimensions);
          if (calculatedSqft > 0 && calculatedSqft !== m.sqft) {
            setValue(`measurements.${index}.sqft`, calculatedSqft);
          }
        }
      }
    );
  }, [watchMeasurements, setValue]);

  // Room Sync Logic: Measurements -> Requirements
  useEffect(() => {
    const currentM = watchMeasurements || [];
    const prevMList = prevMeasurementsRef.current;
    const currentR = watch("requirements") || [];

    currentM.forEach((cm: { room: string }, i: number) => {
      const pm = prevMList[i];

      // If room name changed or is a new entry with a name
      if (cm.room && (!pm || pm.room !== cm.room)) {
        if (pm && pm.room) {
          // Rename existing linked requirement
          const rIndex = currentR.findIndex((r: { room: string }) => r.room === pm.room);
          if (rIndex > -1) {
            setValue(`requirements.${rIndex}.room`, cm.room);
            // Auto-adjust category context
            const lowerRoom = cm.room.toLowerCase();
            if (lowerRoom.includes("kitchen")) {
              setValue(`requirements.${rIndex}.category`, "Kitchen" as const);
            } else if (lowerRoom.includes("bathroom") || lowerRoom.includes("toilet")) {
              setValue(`requirements.${rIndex}.category`, "Bathroom" as const);
            }
          }
        } else {
          // New measured room added - inject requirement if missing
          if (!currentR.some((r: { room: string }) => r.room === cm.room)) {
            appendRequirement({
              room: cm.room,
              category: cm.room.toLowerCase().includes("kitchen") ? "Kitchen" : "Room",
              options: [],
              notes: "",
            });
          }
        }
      }
    });
    prevMeasurementsRef.current = JSON.parse(JSON.stringify(currentM));
  }, [watchMeasurements, setValue, appendRequirement, watch]);

  const handleRemoveMeasurement = (index: number) => {
    const roomName = (watchMeasurements || [])[index]?.room;

    // Always remove the measurement line
    removeMeasurement(index);

    if (roomName) {
      const currentR = watch("requirements") || [];
      const rIndex = currentR.findIndex(
        (r: { room: string; options?: string[]; notes?: string }) => r.room === roomName
      );

      if (rIndex > -1) {
        const req = currentR[rIndex];
        const isPopulated =
          (req.options && req.options.length > 0) || (req.notes && req.notes.trim().length > 0);

        if (!isPopulated) {
          removeRequirement(rIndex);
        } else {
          toast.warning(
            `Entry for "${roomName}" was removed from measurements, but kept in scope as it contains data.`
          );
        }
      }
    }
  };

  const onSubmit = async (data: Record<string, unknown>) => {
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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-5xl mx-auto pb-32">
      {/* Property Info */}
      <Card className="rounded-none border-2 border-slate-900 shadow-none">
        <CardHeader className="bg-slate-900 p-4">
          <CardTitle className="text-white text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <Info className="w-4 h-4 opacity-50" />
            Basic Property Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Type
            </Label>
            <Controller
              name="propertyInfo.type"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="h-10 rounded-none border-slate-200 focus:border-slate-900 transition-colors bg-slate-50/10">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="flat">Flat</SelectItem>
                    <SelectItem value="house">House</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              BHK
            </Label>
            <Input
              type="number"
              {...register("propertyInfo.bhk", { valueAsNumber: true })}
              className="h-10 rounded-none border-slate-200 font-bold"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Area (Sq Ft)
            </Label>
            <Input
              type="number"
              {...register("propertyInfo.area", { valueAsNumber: true })}
              className="h-10 rounded-none border-slate-200 font-mono font-bold"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Location
            </Label>
            <Input
              {...register("propertyInfo.location")}
              placeholder="e.g. Bandra, Mumbai"
              className="h-10 rounded-none border-slate-200 italic"
            />
          </div>
        </CardContent>
      </Card>

      {/* Measurements */}
      <Card className="rounded-none border-2 border-slate-900 shadow-none">
        <CardHeader className="flex flex-row items-center justify-between border-b-2 border-slate-900/5 p-4">
          <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <Ruler className="w-4 h-4 text-slate-400" />
            Field Measurements
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-none border-2 border-slate-900 font-bold uppercase text-[10px]"
            onClick={() => appendMeasurement({ room: "", dimensions: "", sqft: 0 })}
          >
            <Plus className="w-4 h-4 mr-2" /> Add Dimension
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Target Room/Area
                </th>
                <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Dimensions (L x W)
                </th>
                <th className="px-6 py-3 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">
                  Total SqFt
                </th>
                <th className="px-4 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {measurementFields.map((field, index) => (
                <tr key={field.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <Input
                      {...register(`measurements.${index}.room` as const)}
                      placeholder="e.g. Master Bedroom"
                      className="h-8 border-none p-0 focus-visible:ring-0 font-bold text-sm bg-transparent"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <Input
                      {...register(`measurements.${index}.dimensions` as const)}
                      placeholder="e.g. 12x14 ft"
                      className="h-8 border-none p-0 focus-visible:ring-0 font-mono text-sm bg-transparent"
                    />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Input
                        type="number"
                        {...register(`measurements.${index}.sqft` as const, {
                          valueAsNumber: true,
                        })}
                        className="h-8 w-24 text-right border-none p-0 focus-visible:ring-0 font-mono font-bold text-slate-900 bg-transparent"
                      />
                      <span className="text-[10px] font-black uppercase text-slate-300">sqft</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-right">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-300 hover:text-red-500 rounded-none opacity-0 group-hover:opacity-100 transition-all"
                      onClick={() => handleRemoveMeasurement(index)}
                    >
                      <Trash className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {measurementFields.length === 0 && (
            <div className="p-10 text-center italic text-slate-400 text-xs">
              No measurements recorded.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Requirements */}
      <Card className="rounded-none border-2 border-slate-900 shadow-none">
        <CardHeader className="flex flex-row items-center justify-between border-b-2 border-slate-900/5 p-4">
          <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-slate-400" />
            Scope of Work & Requirements
          </CardTitle>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-none border-2 border-slate-900 font-bold uppercase text-[10px]"
            onClick={() =>
              appendRequirement({ room: "", category: "Room", options: [], notes: "" })
            }
          >
            <Plus className="w-4 h-4 mr-2" /> Add Requirement
          </Button>
        </CardHeader>
        <CardContent className="p-0 divide-y-2 divide-slate-100">
          {requirementFields.map((field, index) => {
            const category = watch(`requirements.${index}.category`);
            const options = PRESET_OPTIONS[category] || [];

            return (
              <div key={field.id} className="p-8 space-y-6 bg-white group relative">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Room/Area Label
                      </Label>
                      <Input
                        {...register(`requirements.${index}.room` as const)}
                        placeholder="Room name"
                        className="h-10 rounded-none border-slate-900 font-black uppercase tracking-tight"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                        Category Context
                      </Label>
                      <Controller
                        name={`requirements.${index}.category` as const}
                        control={control}
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className="h-10 rounded-none border-slate-900 font-black uppercase tracking-tight">
                              <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                              {CATEGORIES.map((c) => (
                                <SelectItem key={c} value={c}>
                                  {c}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      Standard Options Checklist
                    </Label>
                    <div className="grid grid-cols-2 gap-3 bg-slate-50 p-4 border border-slate-100">
                      {options.map((option) => (
                        <div key={option} className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            value={option}
                            {...register(`requirements.${index}.options` as const)}
                            id={`opt-${index}-${option}`}
                            className="w-4 h-4 rounded-none border-2 border-slate-900 text-slate-900 focus:ring-0 cursor-pointer"
                          />
                          <Label
                            htmlFor={`opt-${index}-${option}`}
                            className="text-[11px] font-black uppercase tracking-tight cursor-pointer"
                          >
                            {option}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Specific Technical Notes
                  </Label>
                  <Textarea
                    {...register(`requirements.${index}.notes` as const)}
                    placeholder="e.g. Needs hidden lighting behind the bed, or specialized tile pattern..."
                    className="min-h-[80px] rounded-none border-slate-200 focus-visible:ring-slate-900 bg-slate-50/30"
                  />
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeRequirement(index)}
                  className="absolute top-4 right-4 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all rounded-none"
                >
                  <Trash className="w-4 h-4 mr-2" /> Remove Entry
                </Button>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* Preferences & Meta */}
      <Card className="rounded-none border-2 border-slate-900 shadow-none">
        <CardHeader className="bg-slate-50 p-4 border-b border-slate-200">
          <CardTitle className="text-xs font-black uppercase tracking-widest">
            Client Expectations & Timeline
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Preferred Design Aesthetic
            </Label>
            <Input
              {...register("preferences.style")}
              placeholder="e.g. Contemporary, Minimalist"
              className="h-10 rounded-none border-slate-200"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Target Delivery Timeline
            </Label>
            <Input
              {...register("timeline")}
              placeholder="e.g. 4-6 months"
              className="h-10 rounded-none border-slate-200"
            />
          </div>
          <div className="col-span-full space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              General Internal Narrative
            </Label>
            <Textarea
              {...register("notes")}
              placeholder="Summarize the client vibe and overall site condition..."
              className="min-h-[120px] rounded-none border-slate-200 focus-visible:ring-slate-900"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          className="rounded-none border-2 border-slate-900 font-bold uppercase px-8"
          onClick={() => router.back()}
        >
          Discard Data
        </Button>
        <Button
          type="submit"
          className="rounded-none bg-slate-900 text-white font-bold uppercase px-12 hover:bg-slate-800"
          disabled={loading}
        >
          {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Commit Survey Document
        </Button>
      </div>
    </form>
  );
}
