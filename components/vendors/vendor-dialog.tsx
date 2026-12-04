"use client";

import { useState, useEffect, ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { vendorSchema } from "@/lib/validations";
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
import { User, Phone, Mail, Loader2, MapPin, Tag, Landmark, FileText } from "lucide-react";
import { toast } from "sonner";
import { Vendor } from "@/types";

interface VendorDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  vendor?: Vendor | null;
  onSuccess?: (vendor: Vendor) => void;
  trigger?: ReactNode;
}

interface VendorFormData {
  name: string;
  contactPerson: string;
  phone: string;
  email?: string;
  category: string;
  address?: string;
  gstNumber?: string;
  notes?: string;
}

export function VendorDialog({
  open: controlledOpen,
  onOpenChange: controlledOnOpenChange,
  vendor,
  onSuccess,
  trigger,
}: VendorDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const onOpenChange =
    controlledOnOpenChange !== undefined ? controlledOnOpenChange : setInternalOpen;

  const isEdit = !!vendor;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VendorFormData>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      name: "",
      contactPerson: "",
      phone: "",
      email: "",
      category: "Plywood",
      address: "",
      gstNumber: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (vendor) {
        reset({
          name: vendor.name,
          contactPerson: vendor.contactPerson,
          phone: vendor.phone,
          email: vendor.email || "",
          category: vendor.category,
          address: vendor.address || "",
          gstNumber: vendor.gstNumber || "",
          notes: vendor.notes || "",
        });
      } else {
        reset({
          name: "",
          contactPerson: "",
          phone: "",
          email: "",
          category: "Plywood",
          address: "",
          gstNumber: "",
          notes: "",
        });
      }
    }
  }, [open, vendor, reset]);

  const onSubmit = async (data: VendorFormData) => {
    setLoading(true);
    const url = isEdit ? `/api/vendors/${vendor.id}` : "/api/vendors";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const savedVendor = await res.json();
        toast.success(isEdit ? "Vendor details updated" : "New vendor added successfully");
        if (onSuccess) onSuccess(savedVendor);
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
            {isEdit ? "Update Vendor Profile" : "Onboard New Vendor"}
          </DialogTitle>
          <DialogDescription className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-1">
            {isEdit
              ? "Modify the operational details for this supplier."
              : "Configure primary contact and category for procurement."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="px-8 py-6 space-y-6 max-h-[70vh] overflow-y-auto"
        >
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Company Name
            </Label>
            <div className="relative">
              <Landmark className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8]" />
              <Input
                {...register("name")}
                placeholder="e.g. Paramount Plywoods"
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
                Contact Person
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8]" />
                <Input
                  {...register("contactPerson")}
                  placeholder="Enter name"
                  className="pl-10 h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30"
                  required
                />
              </div>
              {errors.contactPerson && (
                <p className="text-xs text-red-500 font-bold">
                  {errors.contactPerson.message as string}
                </p>
              )}
            </div>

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
                    <SelectItem value="Electrical">Electrical</SelectItem>
                    <SelectItem value="Plumbing">Plumbing</SelectItem>
                    <SelectItem value="Paint">Paint</SelectItem>
                    <SelectItem value="Glass">Glass</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Phone number
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8]" />
                <Input
                  {...register("phone")}
                  placeholder="9876543210"
                  className="pl-10 h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30"
                  required
                />
              </div>
              {errors.phone && (
                <p className="text-xs text-red-500 font-bold">{errors.phone.message as string}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                Email Address (Optional)
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8]" />
                <Input
                  {...register("email")}
                  placeholder="vendor@example.com"
                  className="pl-10 h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-500 font-bold">{errors.email.message as string}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
                GST Number (Optional)
              </Label>
              <div className="relative">
                <FileText className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8]" />
                <Input
                  {...register("gstNumber")}
                  placeholder="22AAAAA0000A1Z5"
                  className="pl-10 h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30 uppercase"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Office Address (Optional)
            </Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-[#9498B8]" />
              <Input
                {...register("address")}
                placeholder="Enter full address"
                className="pl-10 h-12 border-[#363A52] focus:border-[#F05722] transition-colors bg-[#212436]/30"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-[#9498B8]">
              Internal Notes
            </Label>
            <textarea
              {...register("notes")}
              placeholder="Additional details about credit terms, delivery speed, etc."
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
                "Update Vendor"
              ) : (
                "Save Vendor"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
