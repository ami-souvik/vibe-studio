"use client";

import { useForm, useFieldArray, Resolver, Controller, useWatch } from "react-hook-form";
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
import { Plus, Trash, Loader2, Ruler, ClipboardList, Info, PlusCircle } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { parseSpecsToFtIn } from "@/lib/quotation-utils";
import { toast } from "sonner";
import { SiteVisitDraft, MeasurementUnit } from "@/types";

const PRESET_OPTIONS: Record<string, string[]> = {
  Room: ["Wardrobe", "False Ceiling", "Lighting", "Custom"],
  Kitchen: ["Modular Kitchen", "Tiles", "False Ceiling", "Lighting", "Custom"],
  Bathroom: ["Tiles", "Lighting", "Custom"],
  Other: ["Civil Work", "Tiles", "Custom"],
  Custom: ["Custom"],
};

const CATEGORIES = ["Room", "Kitchen", "Bathroom", "Other", "Custom"] as const;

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
        {
          room: "Living Room",
          dimensions: "",
          unit: "ft-in",
          category: "Room",
          sqft: 0,
          dimFtIn: "",
          requirements: { options: [], notes: "" },
        },
        {
          room: "Kitchen",
          dimensions: "",
          unit: "ft-in",
          category: "Kitchen",
          sqft: 0,
          dimFtIn: "",
          requirements: { options: [], notes: "" },
        },
        {
          room: "Master Bedroom",
          dimensions: "",
          unit: "ft-in",
          category: "Room",
          sqft: 0,
          dimFtIn: "",
          requirements: { options: [], notes: "" },
        },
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

  // Tracking for diff checking
  const watchMeasurements = useWatch({
    control,
    name: "measurements",
  });

  const lastProcessedRef = useRef<string[]>([]);

  // Sync dimensions to sqft and ft-in preview
  useEffect(() => {
    const currentMeasurements = watchMeasurements || [];

    currentMeasurements.forEach((m, index) => {
      if (!m) return;

      const stateKey = `${m.dimensions}-${m.unit}`;
      if (lastProcessedRef.current[index] === stateKey) return;

      if (m.dimensions?.includes("x") || m.dimensions?.includes("*")) {
        const { area, preview } = parseSpecsToFtIn(
          m.dimensions,
          (m.unit || "ft-in") as MeasurementUnit
        );

        if (area >= 0 && area !== m.sqft) {
          setValue(`measurements.${index}.sqft`, parseFloat(area.toFixed(2)), {
            shouldDirty: true,
            shouldTouch: true,
            shouldValidate: true,
          });
        }
        if (preview && preview !== m.dimFtIn) {
          setValue(`measurements.${index}.dimFtIn`, preview, {
            shouldDirty: true,
            shouldTouch: true,
            shouldValidate: true,
          });
        }
      } else if (m.dimFtIn || (m.sqft && m.sqft > 0)) {
        setValue(`measurements.${index}.sqft`, 0, { shouldValidate: true });
        setValue(`measurements.${index}.dimFtIn`, "", { shouldValidate: true });
      }

      lastProcessedRef.current[index] = stateKey;
    });
  }, [watchMeasurements, setValue]);

  const onSubmit = async (data: SiteVisitFormData) => {
    setLoading(true);
    try {
      const isEdit = !!initialData?.id;
      const url = isEdit ? `/api/site-visit/${initialData.id}` : "/api/site-visit";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const result = await res.json();
        toast.success(isEdit ? "Survey record updated" : "Survey record committed");
        router.push(`/site-visit/${isEdit ? initialData.id : result.id}`);
        router.refresh();
      } else {
        throw new Error("Submission failed");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to save survey. Check inputs.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 max-w-5xl mx-auto pb-32">
      {/* 01. Property Info */}
      <Card className="rounded-none border-2 border-slate-900 shadow-none">
        <CardHeader className="bg-slate-900 p-4">
          <CardTitle className="text-white text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <Info className="w-4 h-4 opacity-50" />
            Property Intelligence
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Structure
            </Label>
            <Controller
              name="propertyInfo.type"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="h-10 rounded-none border-slate-200">
                    <SelectValue placeholder="Type" />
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
              BHK <span className="text-red-500">*</span>
            </Label>
            <Input
              type="number"
              {...register("propertyInfo.bhk", { valueAsNumber: true, required: true })}
              className="h-10 rounded-none"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Area (sqft)
            </Label>
            <Input
              type="number"
              {...register("propertyInfo.area", { valueAsNumber: true })}
              className="h-10 rounded-none"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Location <span className="text-red-500">*</span>
            </Label>
            <Input
              {...register("propertyInfo.location", { required: true })}
              className="h-10 rounded-none"
              placeholder="Bandra, Mumbai"
            />
          </div>
        </CardContent>
      </Card>

      {/* 02. Field Measurements */}
      <Card className="rounded-none border-2 border-slate-900 shadow-none">
        <CardHeader className="flex flex-row items-center justify-between border-b-2 border-slate-900/5 p-4">
          <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <Ruler className="w-4 h-4 text-slate-400" />
            Field Measurements
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50">
                  <th className="p-2 text-left text-[9px] font-bold uppercase tracking-widest text-slate-400">
                    Room/Area
                  </th>
                  <th className="p-2 text-left text-[9px] font-bold uppercase tracking-widest text-slate-400">
                    Category
                  </th>
                  <th className="p-2 text-left text-[9px] font-bold uppercase tracking-widest text-slate-400">
                    Input Dimensions
                  </th>
                  <th className="p-2 text-left text-[9px] font-bold uppercase tracking-widest text-slate-400 w-32">
                    Unit
                  </th>
                  <th className="p-2 text-left text-[9px] font-bold uppercase tracking-widest text-slate-400">
                    Equiv (ft. in.)
                  </th>
                  <th className="p-2 text-right text-[9px] font-bold uppercase tracking-widest text-slate-400">
                    SqFt
                  </th>
                  <th className="p-2 w-10"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {measurementFields.map((field, index) => (
                  <tr key={field.id} className="group hover:bg-slate-50/30 transition-colors">
                    <td className="p-2">
                      <Input
                        {...register(`measurements.${index}.room` as const)}
                        className="h-9 rounded-none border-0 border-b border-slate-200 focus:border-slate-900 bg-transparent font-bold text-xs uppercase"
                      />
                    </td>
                    <td className="p-2">
                      <Controller
                        name={`measurements.${index}.category` as const}
                        control={control}
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className="h-8 rounded-none border-slate-200 bg-white text-[10px] font-bold uppercase">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {CATEGORIES.map((c) => (
                                <SelectItem
                                  key={c}
                                  value={c}
                                  className="text-[10px] uppercase font-bold"
                                >
                                  {c}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        {...register(`measurements.${index}.dimensions` as const)}
                        placeholder="e.g. 10x12"
                        className="h-9 rounded-none border-0 border-b border-slate-200 focus:border-slate-900 bg-transparent font-mono text-xs"
                      />
                    </td>
                    <td className="p-2">
                      <Controller
                        name={`measurements.${index}.unit` as const}
                        control={control}
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className="h-8 rounded-none border-slate-200 bg-white text-[10px] font-bold uppercase">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="ft-in" className="text-[10px] font-bold uppercase">
                                ft & in
                              </SelectItem>
                              <SelectItem value="m" className="text-[10px] font-bold uppercase">
                                Meters
                              </SelectItem>
                              <SelectItem value="mm" className="text-[10px] font-bold uppercase">
                                mm
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </td>
                    <td className="p-2">
                      <div className="h-8 flex items-center px-2 bg-white border border-slate-100 text-[10px] font-bold text-slate-500 italic">
                        {watchMeasurements?.[index]?.dimFtIn || "---"}
                      </div>
                    </td>
                    <td className="p-2 text-right">
                      <div className="inline-flex items-center gap-2 bg-slate-900 px-3 py-1.5 text-white">
                        <span className="text-[11px] font-mono font-black italic">
                          {watchMeasurements?.[index]?.sqft || 0}
                        </span>
                      </div>
                    </td>
                    <td className="p-2 text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeMeasurement(index)}
                        className="h-8 w-8 text-slate-300 hover:text-red-500 rounded-none opacity-0 group-hover:opacity-100 transition-all p-0"
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-4 border-t border-slate-100 bg-slate-50/50">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                appendMeasurement({
                  room: "",
                  dimensions: "",
                  unit: "ft-in",
                  category: "Room",
                  sqft: 0,
                  dimFtIn: "",
                  requirements: { options: [], notes: "" },
                })
              }
              className="rounded-none border-2 border-slate-900 font-bold uppercase text-[10px] tracking-widest hover:bg-slate-900 hover:text-white transition-all shadow-sm"
            >
              <PlusCircle className="mr-2 h-3.5 w-3.5" /> Append Measurement
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 03. Requirements Spectrum */}
      <Card className="rounded-none border-2 border-slate-900 shadow-none">
        <CardHeader className="bg-slate-50 p-4 border-b-2 border-slate-900/5">
          <CardTitle className="text-xs font-black uppercase tracking-widest flex items-center gap-2">
            <ClipboardList className="w-4 h-4 text-slate-400" />
            Requirement Spectrum
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0 divide-y-2 divide-slate-100">
          {measurementFields.map((field, index) => {
            const roomName = watch(`measurements.${index}.room`);
            const category = watch(`measurements.${index}.category`);
            const options = PRESET_OPTIONS[category] || [];

            return (
              <div key={field.id} className="bg-white">
                <div className="bg-slate-50/50 p-4 border-b border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black uppercase tracking-widest text-slate-900">
                      {roomName || "Unnamed Area"}
                      <span className="ml-3 text-[10px] font-bold text-slate-400 uppercase border border-slate-200 px-2.5 py-0.5">
                        {category}
                      </span>
                    </span>
                  </div>
                </div>

                <div className="p-8 space-y-8">
                  <div className="space-y-4">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 border-b-2 border-slate-100 pb-1 w-fit">
                      Standard Scope Options
                    </Label>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50/30 p-6 border-2 border-slate-100">
                      {options.map((option) => (
                        <div key={option} className="flex items-center space-x-3 group/opt">
                          <input
                            type="checkbox"
                            value={option}
                            {...register(`measurements.${index}.requirements.options` as const)}
                            id={`opt-${index}-${option}`}
                            className="w-4 h-4 rounded-none border-2 border-slate-300 text-slate-900 focus:ring-0 cursor-pointer"
                          />
                          <Label
                            htmlFor={`opt-${index}-${option}`}
                            className="text-[11px] font-bold uppercase tracking-tight cursor-pointer text-slate-500 group-hover/opt:text-slate-900 transition-colors"
                          >
                            {option}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500 border-b-2 border-slate-100 pb-1 w-fit">
                      Qualitative Requirements
                    </Label>
                    <Textarea
                      {...register(`measurements.${index}.requirements.notes` as const)}
                      placeholder="Describe specific finishes, lighting requirements, or client-specific furniture..."
                      className="min-h-[100px] rounded-none border-slate-200 bg-white focus:border-slate-900 transition-colors"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      {/* 04. Meta */}
      <Card className="rounded-none border-2 border-slate-900 shadow-none">
        <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Design Aesthetic
            </Label>
            <Input
              {...register("preferences.style")}
              placeholder="e.g. Modern Minimalist"
              className="h-10 rounded-none"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Target Timeline
            </Label>
            <Input
              {...register("timeline")}
              placeholder="e.g. 3-4 Months"
              className="h-10 rounded-none"
            />
          </div>
          <div className="col-span-full space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Survey Summary / Internal Notes
            </Label>
            <Textarea
              {...register("notes")}
              placeholder="Overall client vibe, site conditions, obstacles..."
              className="min-h-[120px] rounded-none"
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4 p-8 bg-slate-50 border-t-2 border-slate-900 sticky bottom-0 z-50">
        <Button
          type="button"
          variant="outline"
          className="rounded-none border-2 border-slate-900 font-bold uppercase px-8"
          onClick={() => router.back()}
        >
          Discard
        </Button>
        <Button
          type="submit"
          className="rounded-none bg-slate-900 text-white font-bold uppercase px-12 hover:bg-slate-800 shadow-[4px_4px_0px_#cbd5e1]"
          disabled={loading}
        >
          {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Commit Site Survey
        </Button>
      </div>
    </form>
  );
}
