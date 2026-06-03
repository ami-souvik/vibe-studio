import { useForm, useFieldArray, Resolver, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { siteVisitSchema } from "@/lib/validations";
import { Button } from "shared";
import {
  Input,
  Select,
  Textarea,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectContent,
} from "@/components/ui/core";
import { Label } from "@/components/ui/label";
import { Trash, PlusCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { useRouter } from "next/navigation";
import { parseSpecsToFtIn } from "@/lib/quotation-utils";
import { toast } from "sonner";
import { SiteVisitDraft, MeasurementUnit } from "@/types";
import { cn } from "@/lib/utils";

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

export type SiteVisitFormHandle = {
  submit: () => void;
};

type SiteVisitFormData = z.infer<typeof siteVisitSchema>;

export const SiteVisitForm = forwardRef<SiteVisitFormHandle, SiteVisitFormProps>(
  ({ leadId, initialData }, ref) => {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [activeSections, setActiveSections] = useState<string[]>([
      "property",
      "measurements",
      "requirements",
      "meta",
    ]);

    const toggleSection = (section: string) => {
      setActiveSections((prev) =>
        prev.includes(section) ? prev.filter((s) => s !== section) : [...prev, section]
      );
    };

    const {
      register,
      control,
      handleSubmit,
      watch,
      setValue,
      formState: { errors },
    } = useForm<SiteVisitFormData>({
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

    const watchMeasurements = useWatch({
      control,
      name: "measurements",
    });

    const lastProcessedRef = useRef<string[]>([]);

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

    useImperativeHandle(ref, () => ({
      submit: () => {
        handleSubmit(onSubmit)();
      },
    }));

    return (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-5xl mx-auto pb-20">
        <div className="flex justify-end gap-2 mb-4">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setActiveSections(["property", "measurements", "requirements", "meta"])}
            className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8] hover:text-[#F0F2FA]"
          >
            Expand All
          </Button>
          <div className="w-[1px] h-4 bg-slate-200 self-center" />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setActiveSections([])}
            className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8] hover:text-[#F0F2FA]"
          >
            Collapse All
          </Button>
        </div>

        {/* 01. Property Info */}
        <div className="border border-[#363A52] rounded-2xl overflow-hidden bg-[#1A1D2B] shadow-sm">
          <button
            type="button"
            onClick={() => toggleSection("property")}
            className="w-full flex items-center justify-between p-6 bg-[#212436] hover:bg-slate-100/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-bold">
                01
              </div>
              <div className="text-left">
                <h3 className="text-sm font-bold text-[#F0F2FA] uppercase tracking-widest">
                  Property Intelligence
                </h3>
                <p className="text-[10px] text-[#9498B8] font-medium">BASIC STRUCTURE & LOCATION</p>
              </div>
            </div>
            {activeSections.includes("property") ? (
              <ChevronUp className="w-5 h-5 text-[#9498B8]" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#9498B8]" />
            )}
          </button>
          {activeSections.includes("property") && (
            <div className="p-8 border-t border-[#2A2D3E] grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8]">
                  Structure
                </Label>
                <Controller
                  name="propertyInfo.type"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-11 rounded-xl border-[#363A52]">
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
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8]">
                  BHK <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  {...register("propertyInfo.bhk", {
                    valueAsNumber: true,
                    required: "BHK is required",
                  })}
                  className={cn("h-11 rounded-xl", errors.propertyInfo?.bhk && "border-red-500")}
                />
                {errors.propertyInfo?.bhk && (
                  <p className="text-[10px] text-red-500 font-bold uppercase mt-1">
                    {errors.propertyInfo.bhk.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8]">
                  Area (sqft)
                </Label>
                <Input
                  type="number"
                  {...register("propertyInfo.area", { valueAsNumber: true })}
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-bold uppercase tracking-widest text-[#9498B8]">
                  Location <span className="text-red-500">*</span>
                </Label>
                <Input
                  {...register("propertyInfo.location", { required: "Location is required" })}
                  className={cn(
                    "h-11 rounded-xl",
                    errors.propertyInfo?.location && "border-red-500"
                  )}
                  placeholder="Bandra, Mumbai"
                />
                {errors.propertyInfo?.location && (
                  <p className="text-[10px] text-red-500 font-bold uppercase mt-1">
                    {errors.propertyInfo.location.message}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 02. Field Measurements */}
        <div className="border border-[#363A52] rounded-2xl overflow-hidden bg-[#1A1D2B] shadow-sm">
          <button
            type="button"
            onClick={() => toggleSection("measurements")}
            className="w-full flex items-center justify-between p-6 bg-[#212436] hover:bg-slate-100/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-bold">
                02
              </div>
              <div className="text-left">
                <h3 className="text-sm font-bold text-[#F0F2FA] uppercase tracking-widest">
                  Field Measurements
                </h3>
                <p className="text-[10px] text-[#9498B8] font-medium">DIMENSIONS & SQFT DATA</p>
              </div>
            </div>
            {activeSections.includes("measurements") ? (
              <ChevronUp className="w-5 h-5 text-[#9498B8]" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#9498B8]" />
            )}
          </button>
          {activeSections.includes("measurements") && (
            <div className="p-0 border-t border-[#2A2D3E]">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-[#2A2D3E] bg-[#212436]/50">
                      <th className="p-4 text-left text-[9px] font-bold uppercase tracking-widest text-[#9498B8]">
                        Room/Area
                      </th>
                      <th className="p-4 text-left text-[9px] font-bold uppercase tracking-widest text-[#9498B8]">
                        Category
                      </th>
                      <th className="p-4 text-left text-[9px] font-bold uppercase tracking-widest text-[#9498B8]">
                        Input Dimensions
                      </th>
                      <th className="p-4 text-left text-[9px] font-bold uppercase tracking-widest text-[#9498B8] w-32">
                        Unit
                      </th>
                      <th className="p-4 text-left text-[9px] font-bold uppercase tracking-widest text-[#9498B8]">
                        Equiv (ft. in.)
                      </th>
                      <th className="p-4 text-right text-[9px] font-bold uppercase tracking-widest text-[#9498B8]">
                        SqFt
                      </th>
                      <th className="p-4 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {measurementFields.map((field, index) => (
                      <tr key={field.id} className="group hover:bg-zinc-50/50 transition-all">
                        <td className="p-4">
                          <Input
                            {...register(`measurements.${index}.room` as const)}
                            className="h-10 rounded-xl border-[#363A52] focus:border-zinc-900 bg-transparent font-bold text-xs uppercase"
                          />
                        </td>
                        <td className="p-4">
                          <Controller
                            name={`measurements.${index}.category` as const}
                            control={control}
                            render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                <SelectTrigger className="h-10 rounded-xl border-[#363A52] bg-[#1A1D2B] text-[10px] font-bold uppercase">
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
                        <td className="p-4">
                          <Input
                            {...register(`measurements.${index}.dimensions` as const)}
                            placeholder="e.g. 10x12"
                            className="h-10 rounded-xl border-[#363A52] focus:border-zinc-900 bg-transparent font-mono text-xs"
                          />
                        </td>
                        <td className="p-4">
                          <Controller
                            name={`measurements.${index}.unit` as const}
                            control={control}
                            render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                <SelectTrigger className="h-10 rounded-xl border-[#363A52] bg-[#1A1D2B] text-[10px] font-bold uppercase">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem
                                    value="ft-in"
                                    className="text-[10px] font-bold uppercase"
                                  >
                                    ft & in
                                  </SelectItem>
                                  <SelectItem value="m" className="text-[10px] font-bold uppercase">
                                    Meters
                                  </SelectItem>
                                  <SelectItem
                                    value="mm"
                                    className="text-[10px] font-bold uppercase"
                                  >
                                    mm
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </td>
                        <td className="p-4">
                          <div className="h-10 flex items-center px-4 bg-[#1A1D2B] border border-[#363A52] rounded-xl text-[10px] font-bold text-[#9498B8] italic">
                            {watchMeasurements?.[index]?.dimFtIn || "---"}
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <div className="inline-flex items-center gap-2 bg-zinc-900 px-4 py-2 rounded-xl text-white">
                            <span className="text-xs font-mono font-black italic">
                              {watchMeasurements?.[index]?.sqft || 0}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeMeasurement(index)}
                            className="h-8 w-8 text-[#5C6080] hover:text-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-all p-0"
                          >
                            <Trash className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="p-6 bg-[#212436]/50">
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
                  className="rounded-xl border border-[#363A52] bg-[#1A1D2B] font-bold uppercase text-[10px] tracking-widest hover:bg-zinc-900 hover:text-white transition-all shadow-sm h-11 px-6 text-zinc-600"
                >
                  <PlusCircle className="mr-2 h-4 w-4" /> Append Measurement
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* 03. Requirements Spectrum */}
        <div className="border border-[#363A52] rounded-2xl overflow-hidden bg-[#1A1D2B] shadow-sm">
          <button
            type="button"
            onClick={() => toggleSection("requirements")}
            className="w-full flex items-center justify-between p-6 bg-[#212436] hover:bg-slate-100/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-bold">
                03
              </div>
              <div className="text-left">
                <h3 className="text-sm font-bold text-[#F0F2FA] uppercase tracking-widest">
                  Requirement Spectrum
                </h3>
                <p className="text-[10px] text-[#9498B8] font-medium">
                  QUALITATIVE SCOPE & FINISHES
                </p>
              </div>
            </div>
            {activeSections.includes("requirements") ? (
              <ChevronUp className="w-5 h-5 text-[#9498B8]" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#9498B8]" />
            )}
          </button>
          {activeSections.includes("requirements") && (
            <div className="divide-y divide-slate-100 border-t border-[#2A2D3E]">
              {measurementFields.map((field, index) => {
                const roomName = watch(`measurements.${index}.room`);
                const category = watch(`measurements.${index}.category`);
                const options = PRESET_OPTIONS[category] || [];

                return (
                  <div key={field.id} className="p-8 space-y-8">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-black uppercase tracking-widest text-[#F0F2FA]">
                          {roomName || "Unnamed Area"}
                        </span>
                        <span className="text-[9px] font-black text-zinc-400 uppercase bg-zinc-50 border border-zinc-100 px-3 py-1 rounded-full">
                          {category}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                        Standard Scope Options
                      </Label>
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {options.map((option) => (
                          <label
                            key={option}
                            className="flex items-center space-x-3 group/opt p-4 rounded-xl border border-[#2A2D3E] bg-[#212436]/30 hover:bg-[#1A1D2B] hover:border-zinc-200 hover:shadow-sm transition-all cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              value={option}
                              {...register(`measurements.${index}.requirements.options` as const)}
                              className="w-4 h-4 rounded-md border-slate-300 text-[#F0F2FA] focus:ring-0 cursor-pointer"
                            />
                            <span className="text-[11px] font-bold uppercase tracking-tight text-[#9498B8] group-hover/opt:text-[#F0F2FA] transition-colors">
                              {option}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                        Qualitative Requirements
                      </Label>
                      <Textarea
                        {...register(`measurements.${index}.requirements.notes` as const)}
                        placeholder="Describe specific finishes, lighting requirements, or client-specific furniture..."
                        className="min-h-[120px] rounded-2xl border-[#363A52] bg-[#212436]/10 focus:border-zinc-900 transition-all p-4 text-sm"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 04. Meta */}
        <div className="border border-[#363A52] rounded-2xl overflow-hidden bg-[#1A1D2B] shadow-sm">
          <button
            type="button"
            onClick={() => toggleSection("meta")}
            className="w-full flex items-center justify-between p-6 bg-[#212436] hover:bg-slate-100/50 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs font-bold">
                04
              </div>
              <div className="text-left">
                <h3 className="text-sm font-bold text-[#F0F2FA] uppercase tracking-widest">
                  Aesthetics and timelines
                </h3>
                <p className="text-[10px] text-[#9498B8] font-medium">DESIGN VIBE & TIMELINE</p>
              </div>
            </div>
            {activeSections.includes("meta") ? (
              <ChevronUp className="w-5 h-5 text-[#9498B8]" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[#9498B8]" />
            )}
          </button>
          {activeSections.includes("meta") && (
            <div className="p-8 border-t border-[#2A2D3E] grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                  Design Aesthetic
                </Label>
                <Input
                  {...register("preferences.style")}
                  placeholder="e.g. Modern Minimalist"
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                  Target Timeline
                </Label>
                <Input
                  {...register("timeline")}
                  placeholder="e.g. 3-4 Months"
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="col-span-full space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                  Survey Summary / Internal Notes
                </Label>
                <Textarea
                  {...register("notes")}
                  placeholder="Overall client vibe, site conditions, obstacles..."
                  className="min-h-[140px] rounded-2xl p-4"
                />
              </div>
            </div>
          )}
        </div>
      </form>
    );
  }
);

SiteVisitForm.displayName = "SiteVisitForm";
