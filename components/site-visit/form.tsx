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
    } = useFieldArray({ control, name: "measurements" });

    const watchMeasurements = useWatch({ control, name: "measurements" });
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
          if (area >= 0 && area !== m.sqft)
            setValue(`measurements.${index}.sqft`, parseFloat(area.toFixed(2)), {
              shouldDirty: true,
              shouldTouch: true,
              shouldValidate: true,
            });
          if (preview && preview !== m.dimFtIn)
            setValue(`measurements.${index}.dimFtIn`, preview, {
              shouldDirty: true,
              shouldTouch: true,
              shouldValidate: true,
            });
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
          toast.success(isEdit ? "Survey updated" : "Survey saved");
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

    useImperativeHandle(ref, () => ({ submit: () => handleSubmit(onSubmit)() }));

    // Helper to update a single dimension value for an option
    const setOptionDimension = (
      index: number,
      option: string,
      dim: "width" | "height" | "length",
      value: string
    ) => {
      const current = watch(`measurements.${index}.requirements.optionDimensions`) || {};
      const existing = current[option] || {};
      const parsed = parseFloat(value);
      setValue(`measurements.${index}.requirements.optionDimensions`, {
        ...current,
        [option]: { ...existing, [dim]: isNaN(parsed) ? undefined : parsed },
      });
    };

    const SectionHeader = ({
      number,
      title,
      subtitle,
      section,
    }: {
      number: string;
      title: string;
      subtitle: string;
      section: string;
    }) => (
      <button
        type="button"
        onClick={() => toggleSection(section)}
        className="w-full flex items-center justify-between p-5 bg-[#212436] hover:bg-[#2A2D3E] transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-zinc-700 text-[#F0F2FA] flex items-center justify-center text-xs font-bold shrink-0">
            {number}
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#F0F2FA]">{title}</h3>
            <p className="text-[10px] text-[#9498B8] font-medium uppercase tracking-widest mt-0.5">
              {subtitle}
            </p>
          </div>
        </div>
        {activeSections.includes(section) ? (
          <ChevronUp className="w-4 h-4 text-[#9498B8] shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-[#9498B8] shrink-0" />
        )}
      </button>
    );

    return (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-5xl mx-auto pb-20">
        {/* Expand / Collapse */}
        <div className="flex justify-end gap-3 mb-2">
          <button
            type="button"
            onClick={() => setActiveSections(["property", "measurements", "requirements", "meta"])}
            className="text-xs font-medium text-[#9498B8] hover:text-[#F0F2FA] transition-colors"
          >
            Expand all
          </button>
          <span className="text-[#363A52]">·</span>
          <button
            type="button"
            onClick={() => setActiveSections([])}
            className="text-xs font-medium text-[#9498B8] hover:text-[#F0F2FA] transition-colors"
          >
            Collapse all
          </button>
        </div>

        {/* 01 — Property Info */}
        <div className="border border-[#2A2D3E] rounded-2xl overflow-hidden bg-[#1A1D2B] shadow-sm">
          <SectionHeader
            number="01"
            title="Property Details"
            subtitle="Structure & location"
            section="property"
          />
          {activeSections.includes("property") && (
            <div className="p-6 border-t border-[#2A2D3E] grid grid-cols-1 md:grid-cols-4 gap-5">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-semibold uppercase tracking-widest text-[#9498B8]">
                  Structure
                </Label>
                <Controller
                  name="propertyInfo.type"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-10 rounded-lg border-[#363A52]">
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
              <div className="space-y-1.5">
                <Label className="text-[10px] font-semibold uppercase tracking-widest text-[#9498B8]">
                  BHK <span className="text-red-500">*</span>
                </Label>
                <Input
                  type="number"
                  {...register("propertyInfo.bhk", { valueAsNumber: true, required: "Required" })}
                  className={cn("h-10 rounded-lg", errors.propertyInfo?.bhk && "border-red-500")}
                />
                {errors.propertyInfo?.bhk && (
                  <p className="text-xs text-red-400 mt-1">{errors.propertyInfo.bhk.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-semibold uppercase tracking-widest text-[#9498B8]">
                  Area (sqft)
                </Label>
                <Input
                  type="number"
                  {...register("propertyInfo.area", { valueAsNumber: true })}
                  className="h-10 rounded-lg"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-semibold uppercase tracking-widest text-[#9498B8]">
                  Location <span className="text-red-500">*</span>
                </Label>
                <Input
                  {...register("propertyInfo.location", { required: "Required" })}
                  className={cn(
                    "h-10 rounded-lg",
                    errors.propertyInfo?.location && "border-red-500"
                  )}
                  placeholder="Bandra, Mumbai"
                />
                {errors.propertyInfo?.location && (
                  <p className="text-xs text-red-400 mt-1">
                    {errors.propertyInfo.location.message}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 02 — Measurements */}
        <div className="border border-[#2A2D3E] rounded-2xl overflow-hidden bg-[#1A1D2B] shadow-sm">
          <SectionHeader
            number="02"
            title="Measurements"
            subtitle="Dimensions & area per room"
            section="measurements"
          />
          {activeSections.includes("measurements") && (
            <div className="border-t border-[#2A2D3E]">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-[#2A2D3E] bg-[#212436]/60">
                      {["Room / Area", "Category", "Dimensions", "Unit", "ft. in.", "Sqft", ""].map(
                        (h) => (
                          <th
                            key={h}
                            className="px-4 py-3 text-left text-[10px] font-semibold uppercase tracking-widest text-[#9498B8]"
                          >
                            {h}
                          </th>
                        )
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2A2D3E]">
                    {measurementFields.map((field, index) => (
                      <tr key={field.id} className="group hover:bg-[#212436]/50 transition-colors">
                        <td className="px-4 py-3">
                          <Input
                            {...register(`measurements.${index}.room` as const)}
                            className="h-9 rounded-lg border-[#363A52] bg-transparent text-xs font-medium text-[#F0F2FA]"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Controller
                            name={`measurements.${index}.category` as const}
                            control={control}
                            render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                <SelectTrigger className="h-9 rounded-lg border-[#363A52] text-xs">
                                  <SelectValue />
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
                        </td>
                        <td className="px-4 py-3">
                          <Input
                            {...register(`measurements.${index}.dimensions` as const)}
                            placeholder="e.g. 10x12"
                            className="h-9 rounded-lg border-[#363A52] bg-transparent font-mono text-xs"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Controller
                            name={`measurements.${index}.unit` as const}
                            control={control}
                            render={({ field }) => (
                              <Select value={field.value} onValueChange={field.onChange}>
                                <SelectTrigger className="h-9 rounded-lg border-[#363A52] text-xs w-28">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="ft-in">ft & in</SelectItem>
                                  <SelectItem value="m">Meters</SelectItem>
                                  <SelectItem value="mm">mm</SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="h-9 flex items-center px-3 bg-[#212436] border border-[#363A52] rounded-lg text-xs font-mono text-[#9498B8] italic min-w-[80px]">
                            {watchMeasurements?.[index]?.dimFtIn || "—"}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="inline-flex items-center bg-zinc-800 border border-[#363A52] px-3 py-1.5 rounded-lg">
                            <span className="text-xs font-mono font-semibold text-[#F0F2FA]">
                              {watchMeasurements?.[index]?.sqft || 0}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => removeMeasurement(index)}
                            className="text-[#5C6080] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 border-t border-[#2A2D3E]">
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
                  className="border-[#363A52] text-[#9498B8] hover:text-[#F0F2FA] hover:border-[#9498B8]"
                >
                  <PlusCircle className="size-4" /> Add Room
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* 03 — Requirements */}
        <div className="border border-[#2A2D3E] rounded-2xl overflow-hidden bg-[#1A1D2B] shadow-sm">
          <SectionHeader
            number="03"
            title="Requirements"
            subtitle="Scope & finishes per room"
            section="requirements"
          />
          {activeSections.includes("requirements") && (
            <div className="divide-y divide-[#2A2D3E] border-t border-[#2A2D3E]">
              {measurementFields.map((field, index) => {
                const roomName = watch(`measurements.${index}.room`);
                const category = watch(`measurements.${index}.category`);
                const options = PRESET_OPTIONS[category] || [];

                return (
                  <div key={field.id} className="p-6 space-y-5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#F0F2FA]">
                        {roomName || "Unnamed Area"}
                      </span>
                      <span className="text-[10px] font-semibold text-[#9498B8] uppercase bg-[#212436] border border-[#363A52] px-2.5 py-0.5 rounded-full">
                        {category}
                      </span>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-semibold uppercase tracking-widest text-[#9498B8]">
                        Scope Options
                      </Label>
                      <div className="space-y-2">
                        {options.map((option) => {
                          const checkedOptions =
                            watch(`measurements.${index}.requirements.options`) || [];
                          const isChecked = checkedOptions.includes(option);
                          const dims: { width?: number; height?: number; length?: number } =
                            watch(`measurements.${index}.requirements.optionDimensions`)?.[
                              option
                            ] || {};

                          return (
                            <div
                              key={option}
                              className={`rounded-xl border transition-all ${
                                isChecked
                                  ? "border-zinc-500 bg-[#212436]"
                                  : "border-[#363A52] bg-[#212436]/40"
                              }`}
                            >
                              {/* Checkbox row */}
                              <label className="flex items-center gap-2.5 px-4 py-3 cursor-pointer">
                                <input
                                  type="checkbox"
                                  value={option}
                                  {...register(
                                    `measurements.${index}.requirements.options` as const
                                  )}
                                  className="w-4 h-4 rounded border-[#363A52] bg-[#1A1D2B] text-zinc-400 focus:ring-0 cursor-pointer"
                                />
                                <span
                                  className={`text-xs font-medium ${isChecked ? "text-[#F0F2FA]" : "text-[#9498B8]"}`}
                                >
                                  {option}
                                </span>
                              </label>

                              {/* Dimension inputs — visible when checked */}
                              {isChecked && (
                                <div className="px-4 pb-3 flex items-center gap-2 border-t border-[#2A2D3E] pt-3">
                                  <span className="text-[10px] text-[#5C6080] font-semibold uppercase tracking-widest shrink-0 w-16">
                                    W × H × L
                                  </span>
                                  {(
                                    [
                                      { key: "width", placeholder: "W" },
                                      { key: "height", placeholder: "H" },
                                      { key: "length", placeholder: "L" },
                                    ] as const
                                  ).map(({ key, placeholder }, i) => (
                                    <div key={key} className="flex items-center gap-1.5 flex-1">
                                      <input
                                        type="number"
                                        placeholder={placeholder}
                                        defaultValue={dims[key] ?? ""}
                                        onChange={(e) =>
                                          setOptionDimension(index, option, key, e.target.value)
                                        }
                                        className="w-full h-8 rounded-lg bg-[#1A1D2B] border border-[#363A52] px-2.5 text-xs font-mono text-[#F0F2FA] placeholder:text-[#5C6080] focus:outline-none focus:border-zinc-500"
                                      />
                                      {i < 2 && (
                                        <span className="text-[#5C6080] text-xs shrink-0">×</span>
                                      )}
                                    </div>
                                  ))}
                                  <span className="text-[10px] text-[#5C6080] shrink-0">ft</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-semibold uppercase tracking-widest text-[#9498B8]">
                        Notes
                      </Label>
                      <Textarea
                        {...register(`measurements.${index}.requirements.notes` as const)}
                        placeholder="Specific finishes, lighting, client requests..."
                        className="min-h-[100px] rounded-xl border-[#363A52] bg-[#212436]/30 text-sm text-[#F0F2FA] placeholder:text-[#5C6080]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 04 — Meta */}
        <div className="border border-[#2A2D3E] rounded-2xl overflow-hidden bg-[#1A1D2B] shadow-sm">
          <SectionHeader
            number="04"
            title="Aesthetics & Timeline"
            subtitle="Design style & schedule"
            section="meta"
          />
          {activeSections.includes("meta") && (
            <div className="p-6 border-t border-[#2A2D3E] grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <Label className="text-[10px] font-semibold uppercase tracking-widest text-[#9498B8]">
                  Design Style
                </Label>
                <Input
                  {...register("preferences.style")}
                  placeholder="e.g. Modern Minimalist"
                  className="h-10 rounded-lg border-[#363A52]"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-semibold uppercase tracking-widest text-[#9498B8]">
                  Timeline
                </Label>
                <Input
                  {...register("timeline")}
                  placeholder="e.g. 3–4 Months"
                  className="h-10 rounded-lg border-[#363A52]"
                />
              </div>
              <div className="col-span-full space-y-1.5">
                <Label className="text-[10px] font-semibold uppercase tracking-widest text-[#9498B8]">
                  Notes
                </Label>
                <Textarea
                  {...register("notes")}
                  placeholder="Overall client vibe, site conditions, obstacles..."
                  className="min-h-[120px] rounded-xl border-[#363A52] bg-[#212436]/30 text-sm text-[#F0F2FA] placeholder:text-[#5C6080]"
                />
              </div>
            </div>
          )}
        </div>

        <button type="submit" className="hidden" disabled={loading} />
      </form>
    );
  }
);

SiteVisitForm.displayName = "SiteVisitForm";
