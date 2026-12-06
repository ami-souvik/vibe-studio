"use client";

import { useState, useEffect, ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { vendorSchema } from "@/lib/validations";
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
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Update Vendor Profile" : "Onboard New Vendor"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Modify the operational details for this supplier."
              : "Configure primary contact and category for procurement."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Field label="Company Name" required error={errors.name?.message as string | undefined}>
            <Input
              {...register("name")}
              placeholder="e.g. Paramount Plywoods"
              hasError={Boolean(errors.name)}
              required
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field
              label="Contact Person"
              required
              error={errors.contactPerson?.message as string | undefined}
            >
              <Input
                {...register("contactPerson")}
                placeholder="Enter name"
                hasError={Boolean(errors.contactPerson)}
                required
              />
            </Field>

            <Field label="Category">
              <Select {...register("category")}>
                <option value="Plywood">Plywood</option>
                <option value="Hardware">Hardware</option>
                <option value="Laminates">Laminates</option>
                <option value="Electrical">Electrical</option>
                <option value="Plumbing">Plumbing</option>
                <option value="Paint">Paint</option>
                <option value="Glass">Glass</option>
                <option value="Other">Other</option>
              </Select>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field
              label="Phone number"
              required
              error={errors.phone?.message as string | undefined}
            >
              <Input
                {...register("phone")}
                placeholder="9876543210"
                hasError={Boolean(errors.phone)}
                required
              />
            </Field>

            <Field
              label="Email Address (Optional)"
              error={errors.email?.message as string | undefined}
            >
              <Input {...register("email")} placeholder="vendor@example.com" />
            </Field>
          </div>

          <Field label="GST Number (Optional)">
            <Input {...register("gstNumber")} placeholder="22AAAAA0000A1Z5" className="uppercase" />
          </Field>

          <Field label="Office Address (Optional)">
            <Input {...register("address")} placeholder="Enter full address" />
          </Field>

          <Field label="Internal Notes">
            <Textarea
              {...register("notes")}
              placeholder="Additional details about credit terms, delivery speed, etc."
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
