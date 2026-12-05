import { useForm, useFieldArray, Resolver, Controller, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { siteVisitSchema } from "@/lib/validations";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Field,
  Input,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
} from "@polaris-frame/ui";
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

    const FormSectionHeader = ({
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
        className="flex w-full cursor-pointer items-center justify-between border-0 bg-[#fafafa] px-5 py-3.5 text-left transition-colors hover:bg-[#f2f2f2]"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#1a1a1a] text-[11px] font-semibold text-white">
            {number}
          </div>
          <div>
            <h3 className="m-0 text-sm font-semibold text-[#101010]">{title}</h3>
            <p className="m-0 mt-0.5 text-xs text-[#616161]">{subtitle}</p>
          </div>
        </div>
        {activeSections.includes(section) ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-[#616161]" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-[#616161]" />
        )}
      </button>
    );

    return (
      <form onSubmit={handleSubmit(onSubmit)} className="mx-auto max-w-5xl space-y-4 pb-16">
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setActiveSections(["property", "measurements", "requirements", "meta"])}
          >
            Expand all
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setActiveSections([])}>
            Collapse all
          </Button>
        </div>

        {/* 01 — Property Info */}
        <Card padded={false} className="overflow-hidden">
          <FormSectionHeader
            number="01"
            title="Property Details"
            subtitle="Structure & location"
            section="property"
          />
          {activeSections.includes("property") && (
            <div className="grid grid-cols-1 gap-4 border-t border-black/8 p-5 md:grid-cols-4">
              <Field label="Structure">
                <Controller
                  name="propertyInfo.type"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value as "flat" | "house")}
                    >
                      <option value="flat">Flat</option>
                      <option value="house">House</option>
                    </Select>
                  )}
                />
              </Field>
              <Field label="BHK" required error={errors.propertyInfo?.bhk?.message}>
                <Input
                  type="number"
                  {...register("propertyInfo.bhk", { valueAsNumber: true, required: "Required" })}
                  hasError={Boolean(errors.propertyInfo?.bhk)}
                />
              </Field>
              <Field label="Area (sqft)">
                <Input type="number" {...register("propertyInfo.area", { valueAsNumber: true })} />
              </Field>
              <Field label="Location" required error={errors.propertyInfo?.location?.message}>
                <Input
                  {...register("propertyInfo.location", { required: "Required" })}
                  hasError={Boolean(errors.propertyInfo?.location)}
                  placeholder="Bandra, Mumbai"
                />
              </Field>
            </div>
          )}
        </Card>

        {/* 02 — Measurements */}
        <Card padded={false} className="overflow-hidden">
          <FormSectionHeader
            number="02"
            title="Measurements"
            subtitle="Dimensions & area per room"
            section="measurements"
          />
          {activeSections.includes("measurements") && (
            <div className="border-t border-black/8">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Room / Area</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Dimensions</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>ft. in.</TableHead>
                    <TableHead>Sqft</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {measurementFields.map((field, index) => (
                    <TableRow key={field.id} className="group">
                      <TableCell>
                        <Input
                          {...register(`measurements.${index}.room` as const)}
                          className="min-w-[120px]"
                        />
                      </TableCell>
                      <TableCell>
                        <Controller
                          name={`measurements.${index}.category` as const}
                          control={control}
                          render={({ field }) => (
                            <Select
                              value={field.value}
                              onChange={(e) => field.onChange(e.target.value)}
                              className="min-w-[110px]"
                            >
                              {CATEGORIES.map((c) => (
                                <option key={c} value={c}>
                                  {c}
                                </option>
                              ))}
                            </Select>
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          {...register(`measurements.${index}.dimensions` as const)}
                          placeholder="e.g. 10x12"
                          className="min-w-[100px] font-mono"
                        />
                      </TableCell>
                      <TableCell>
                        <Controller
                          name={`measurements.${index}.unit` as const}
                          control={control}
                          render={({ field }) => (
                            <Select
                              value={field.value}
                              onChange={(e) => field.onChange(e.target.value as MeasurementUnit)}
                              className="w-28"
                            >
                              <option value="ft-in">ft &amp; in</option>
                              <option value="m">Meters</option>
                              <option value="mm">mm</option>
                            </Select>
                          )}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex h-[34px] min-w-[80px] items-center rounded-lg border border-black/10 bg-[#f7f7f7] px-2.5 font-mono text-xs text-[#616161]">
                          {watchMeasurements?.[index]?.dimFtIn || "—"}
                        </div>
                      </TableCell>
                      <TableCell numeric>
                        <div className="inline-flex h-[34px] items-center rounded-lg border border-black/10 bg-[#f7f7f7] px-3 font-mono text-xs font-semibold text-[#101010]">
                          {watchMeasurements?.[index]?.sqft || 0}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMeasurement(index)}
                          aria-label="Remove room"
                        >
                          <Trash className="h-4 w-4 text-[#b91c1c]" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="border-t border-black/8 px-4 py-3">
                <Button
                  type="button"
                  variant="secondary"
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
                >
                  <PlusCircle className="size-4" /> Add Room
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* 03 — Requirements */}
        <Card padded={false} className="overflow-hidden">
          <FormSectionHeader
            number="03"
            title="Requirements"
            subtitle="Scope & finishes per room"
            section="requirements"
          />
          {activeSections.includes("requirements") && (
            <div className="divide-y divide-black/8 border-t border-black/8">
              {measurementFields.map((field, index) => {
                const roomName = watch(`measurements.${index}.room`);
                const category = watch(`measurements.${index}.category`);
                const options = PRESET_OPTIONS[category] || [];

                return (
                  <div key={field.id} className="space-y-4 p-5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#101010]">
                        {roomName || "Unnamed Area"}
                      </span>
                      <Badge tone="neutral">{category}</Badge>
                    </div>

                    <div className="space-y-2">
                      <span className="block text-xs font-medium text-[#616161]">
                        Scope Options
                      </span>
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
                              className={cn(
                                "rounded-lg border transition-colors",
                                isChecked
                                  ? "border-[#1a1a1a]/30 bg-[#f7f7f7]"
                                  : "border-black/10 bg-white"
                              )}
                            >
                              <div className="px-3.5 py-2.5">
                                <Checkbox
                                  value={option}
                                  label={option}
                                  {...register(
                                    `measurements.${index}.requirements.options` as const
                                  )}
                                />
                              </div>

                              {isChecked && (
                                <div className="flex items-center gap-2 border-t border-black/8 px-3.5 pt-2.5 pb-3">
                                  <span className="w-16 shrink-0 text-xs font-medium text-[#616161]">
                                    W × H × L
                                  </span>
                                  {(
                                    [
                                      { key: "width", placeholder: "W" },
                                      { key: "height", placeholder: "H" },
                                      { key: "length", placeholder: "L" },
                                    ] as const
                                  ).map(({ key, placeholder }, i) => (
                                    <div key={key} className="flex flex-1 items-center gap-1.5">
                                      <Input
                                        type="number"
                                        placeholder={placeholder}
                                        defaultValue={dims[key] ?? ""}
                                        onChange={(e) =>
                                          setOptionDimension(index, option, key, e.target.value)
                                        }
                                        className="font-mono text-xs"
                                      />
                                      {i < 2 && (
                                        <span className="shrink-0 text-xs text-[#616161]">×</span>
                                      )}
                                    </div>
                                  ))}
                                  <span className="shrink-0 text-xs text-[#616161]">ft</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <Field label="Notes">
                      <Textarea
                        {...register(`measurements.${index}.requirements.notes` as const)}
                        placeholder="Specific finishes, lighting, client requests..."
                        rows={3}
                      />
                    </Field>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        {/* 04 — Meta */}
        <Card padded={false} className="overflow-hidden">
          <FormSectionHeader
            number="04"
            title="Aesthetics & Timeline"
            subtitle="Design style & schedule"
            section="meta"
          />
          {activeSections.includes("meta") && (
            <div className="grid grid-cols-1 gap-4 border-t border-black/8 p-5 md:grid-cols-2">
              <Field label="Design Style">
                <Input {...register("preferences.style")} placeholder="e.g. Modern Minimalist" />
              </Field>
              <Field label="Timeline">
                <Input {...register("timeline")} placeholder="e.g. 3–4 Months" />
              </Field>
              <div className="col-span-full">
                <Field label="Notes">
                  <Textarea
                    {...register("notes")}
                    placeholder="Overall client vibe, site conditions, obstacles..."
                    rows={4}
                  />
                </Field>
              </div>
            </div>
          )}
        </Card>

        <button type="submit" className="hidden" disabled={loading} />
      </form>
    );
  }
);

SiteVisitForm.displayName = "SiteVisitForm";
