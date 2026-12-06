"use client";

import { useState, useEffect, ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { inventorySchema } from "@/lib/validations";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  Input,
  Select,
  Textarea,
} from "@polaris-frame/ui";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { InventoryItem, Vendor } from "@/types";

interface InventoryDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  item?: InventoryItem | null;
  onSuccess?: (item: InventoryItem) => void;
  trigger?: ReactNode;
}

interface InventoryFormData {
  name: string;
  category: string;
  unit: string;
  stockLevel: number;
  minStockLevel: number;
  unitPrice: number;
  vendorId?: string;
  notes?: string;
}

export function InventoryDialog({
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  item,
  onSuccess,
  trigger,
}: InventoryDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [vendors, setVendors] = useState<Vendor[]>([]);

  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const onOpenChange =
    controlledOnOpenChange !== undefined ? controlledOnOpenChange : setInternalOpen;

  const isEdit = !!item;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InventoryFormData>({
    resolver: zodResolver(inventorySchema),
    defaultValues: {
      name: "",
      category: "Plywood",
      unit: "Pcs",
      stockLevel: 0,
      minStockLevel: 5,
      unitPrice: 0,
      vendorId: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (open) {
      fetch("/api/vendors")
        .then((res) => res.json())
        .then((data) => setVendors(Array.isArray(data) ? data : []))
        .catch((err) => {
          console.error("Failed to load vendors", err);
          toast.error("Failed to load vendors");
        });

      if (item) {
        reset({
          name: item.name,
          category: item.category,
          unit: item.unit,
          stockLevel: item.stockLevel,
          minStockLevel: item.minStockLevel,
          unitPrice: item.unitPrice,
          vendorId: item.vendorId || "",
          notes: item.notes || "",
        });
      } else {
        reset({
          name: "",
          category: "Plywood",
          unit: "Pcs",
          stockLevel: 0,
          minStockLevel: 5,
          unitPrice: 0,
          vendorId: "",
          notes: "",
        });
      }
    }
  }, [open, item, reset]);

  const onSubmit = async (data: InventoryFormData) => {
    setLoading(true);
    const url = isEdit ? `/api/inventory/${item.id}` : "/api/inventory";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const savedItem = await res.json();
        toast.success(
          isEdit ? "Stock information updated" : "Item added to inventory successfully"
        );
        if (onSuccess) onSuccess(savedItem);
        onOpenChange(false);
      } else {
        toast.error("Process failed. Please verify the input.");
      }
    } catch (e) {
      console.error(e);
      toast.error("Internal connection error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Adjust Stock Levels" : "Categorize New Asset"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update quantity, pricing or categorization for this stock item."
              : "Define primary attributes for a new inventory record."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Field label="Item Name" required error={errors.name?.message as string | undefined}>
            <Input
              {...register("name")}
              placeholder="e.g. 18mm Marine Plywood"
              hasError={Boolean(errors.name)}
              required
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Category">
              <Select {...register("category")}>
                <option value="Plywood">Plywood</option>
                <option value="Hardware">Hardware</option>
                <option value="Laminates">Laminates</option>
                <option value="Adhesives">Adhesives</option>
                <option value="Electrical">Electrical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Paint">Paint</option>
                <option value="Glass">Glass</option>
                <option value="Other">Other</option>
              </Select>
            </Field>

            <Field label="Merchant / Vendor (Optional)">
              <Select {...register("vendorId")}>
                <option value="">No vendor assigned</option>
                {vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Current Stock Level" required>
              <Input
                {...register("stockLevel", { valueAsNumber: true })}
                type="number"
                placeholder="0"
                required
              />
            </Field>

            <Field label="Min. Alert Level" required>
              <Input
                {...register("minStockLevel", { valueAsNumber: true })}
                type="number"
                placeholder="5"
                required
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Measurement Unit">
              <Select {...register("unit")}>
                <option value="Pcs">Pieces</option>
                <option value="Sqft">Square Feet</option>
                <option value="Nos">Numbers</option>
                <option value="Roll">Rolls</option>
                <option value="Kg">Kilograms</option>
                <option value="Ltr">Liters</option>
              </Select>
            </Field>

            <Field label="Unit Price" required>
              <Input
                {...register("unitPrice", { valueAsNumber: true })}
                prefix="₹"
                type="number"
                step="0.01"
                placeholder="0.00"
                required
              />
            </Field>
          </div>

          <Field label="Product Notes">
            <Textarea
              {...register("notes")}
              placeholder="Additional details about dimensions, brand, or quality standards."
              rows={3}
            />
          </Field>

          <DialogFooter className="border-t border-black/8 pt-4">
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isEdit ? (
                "Sync Changes"
              ) : (
                "Save Item"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
