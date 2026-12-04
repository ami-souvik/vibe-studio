"use client";

import { useState, useEffect, ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { inventorySchema } from "@/lib/validations";
import { Button } from "@polaris-frame/ui";
import {
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/core";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Box, Loader2, Tag, Ruler, IndianRupee, Warehouse, Users, Hash } from "lucide-react";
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
      // Fetch vendors for the dropdown
      fetch("/api/vendors")
        .then((res) => res.json())
        .then((data) => setVendors(data))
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
      <DialogContent className="max-w-2xl bg-background border border-[#2A2D3E] rounded-none p-0 overflow-hidden">
        <DialogHeader className="px-6 py-5 bg-[#1A1D2B] border-b border-[#2A2D3E] border-l-[3px] border-l-[#F05722]">
          <DialogTitle className="text-xl font-black tracking-[-0.02em] text-[#F0F2FA]">
            {isEdit ? "Adjust Stock Levels" : "Categorize New Asset"}
          </DialogTitle>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-1">
            {isEdit
              ? "Update quantity, pricing or categorization for this stock item."
              : "Define primary attributes for a new inventory record."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="px-8 py-6 space-y-6 max-h-[70vh] overflow-y-auto"
        >
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Item Name
            </Label>
            <div className="relative">
              <Box className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8]" />
              <Input
                {...register("name")}
                placeholder="e.g. 18mm Marine Plywood"
                className="pl-10 h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30"
                required
              />
            </div>
            {errors.name && (
              <p className="text-xs text-red-500 font-bold">{errors.name.message as string}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Category
              </Label>
              <div className="relative">
                <Tag className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8] z-10" />
                <Select {...register("category")}>
                  <SelectTrigger className="pl-10 h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Plywood">Plywood</SelectItem>
                    <SelectItem value="Hardware">Hardware</SelectItem>
                    <SelectItem value="Laminates">Laminates</SelectItem>
                    <SelectItem value="Adhesives">Adhesives</SelectItem>
                    <SelectItem value="Electrical">Electrical</SelectItem>
                    <SelectItem value="Plumbing">Plumbing</SelectItem>
                    <SelectItem value="Paint">Paint</SelectItem>
                    <SelectItem value="Glass">Glass</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Merchant / Vendor (Optional)
              </Label>
              <div className="relative">
                <Users className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8] z-10" />
                <Select {...register("vendorId")}>
                  <SelectTrigger className="pl-10 h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30">
                    <SelectValue placeholder="Select vendor" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="null">No vendor assigned</SelectItem>
                    {vendors.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Current Stock Level
              </Label>
              <div className="relative">
                <Warehouse className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8]" />
                <Input
                  {...register("stockLevel", { valueAsNumber: true })}
                  type="number"
                  placeholder="0"
                  className="pl-10 h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Min. Alert Level
              </Label>
              <div className="relative">
                <Hash className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8]" />
                <Input
                  {...register("minStockLevel", { valueAsNumber: true })}
                  type="number"
                  placeholder="5"
                  className="pl-10 h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30"
                  required
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Measurement Unit
              </Label>
              <div className="relative">
                <Ruler className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8] z-10" />
                <Select {...register("unit")}>
                  <SelectTrigger className="pl-10 h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30">
                    <SelectValue placeholder="Select unit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Pcs">Pieces</SelectItem>
                    <SelectItem value="Sqft">Square Feet</SelectItem>
                    <SelectItem value="Nos">Numbers</SelectItem>
                    <SelectItem value="Roll">Rolls</SelectItem>
                    <SelectItem value="Kg">Kilograms</SelectItem>
                    <SelectItem value="Ltr">Liters</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Unit Price (₹)
              </Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8]" />
                <Input
                  {...register("unitPrice", { valueAsNumber: true })}
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  className="pl-10 h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30"
                  required
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Product Notes
            </Label>
            <textarea
              {...register("notes")}
              placeholder="Additional details about dimensions, brand, or quality standards."
              className="w-full min-h-[100px] p-4 text-sm border border-[#363A52] focus:border-[#F05722] outline-none transition-colors bg-[#212436]/30"
            />
          </div>

          <DialogFooter className="pt-6 flex flex-col md:flex-row items-center justify-end gap-3 border-t border-[#2A2D3E] mt-6 pt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-[#9498B8] rounded-none font-bold uppercase tracking-widest text-[10px]"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              size="md"
              className="bg-[#F05722] text-white font-black uppercase tracking-[0.12em] min-w-[160px]"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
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
