"use client";

import { useState, useEffect } from "react";
import { useForm, Resolver, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { leadSchema } from "@/lib/validations";
import { Button, Field, Input, Modal, Select } from "@polaris-frame/ui";
import { User, Phone, Mail, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Lead } from "@/types";

interface LeadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lead?: Lead | null;
  onSuccess?: (lead: Lead) => void;
}

const formSchema = leadSchema.pick({
  name: true,
  phone: true,
  email: true,
  source: true,
  status: true,
  rejected_reason: true,
});

type LeadFormData = z.infer<typeof formSchema>;

export function LeadDialog({ open, onOpenChange, lead, onSuccess }: LeadDialogProps) {
  const [loading, setLoading] = useState(false);
  const isEdit = !!lead;

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm<LeadFormData>({
    resolver: zodResolver(formSchema) as unknown as Resolver<LeadFormData>,
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      source: "facebook_ads",
      status: "new",
      rejected_reason: "",
    },
  });

  useEffect(() => {
    if (open) {
      if (lead) {
        reset({
          name: lead.name,
          phone: lead.phone,
          email: lead.email || "",
          source: lead.source as LeadFormData["source"],
          status: lead.status as LeadFormData["status"],
          rejected_reason: lead.rejected_reason || "",
        });
      } else {
        reset({
          name: "",
          phone: "",
          email: "",
          source: "facebook_ads",
          status: "new",
          rejected_reason: "",
        });
      }
    }
  }, [open, lead, reset]);

  const onSubmit = async (data: LeadFormData) => {
    setLoading(true);
    const url = isEdit ? `/api/leads/${lead?.id}` : "/api/leads";
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const savedLead = await res.json();
        toast.success(isEdit ? "Lead updated successfully" : "Lead captured successfully");
        if (onSuccess) onSuccess(savedLead);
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
    <Modal
      open={open}
      onClose={() => onOpenChange(false)}
      maxWidth={560}
      title={isEdit ? "Update Lead Credentials" : "Initialize New Lead"}
    >
      <p className="mb-4 text-xs text-[#616161]">
        {isEdit
          ? "Modify the contact information for this conversion record."
          : "Capture primary details to start a new sales journey."}
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Field label="Full name" required error={errors.name?.message as string | undefined}>
          <Input
            {...register("name")}
            prefix={<User className="h-3.5 w-3.5 text-[#8a8a8a]" />}
            placeholder="Enter full name"
            hasError={!!errors.name}
            required
          />
        </Field>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field
            label="Phone number"
            hint="Without +91"
            required
            error={errors.phone?.message as string | undefined}
          >
            <Input
              {...register("phone")}
              prefix={<Phone className="h-3.5 w-3.5 text-[#8a8a8a]" />}
              placeholder="9876543210"
              hasError={!!errors.phone}
              required
            />
          </Field>

          <Field
            label="Email Address (Optional)"
            error={errors.email?.message as string | undefined}
          >
            <Input
              {...register("email")}
              prefix={<Mail className="h-3.5 w-3.5 text-[#8a8a8a]" />}
              placeholder="client@example.com"
              hasError={!!errors.email}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-black/8 pt-4 md:grid-cols-2">
          <Field label="Acquisition Source">
            <Controller
              name="source"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onChange={(e) => field.onChange(e.target.value)}>
                  <option value="facebook_ads">Facebook Ads</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="referral">Referral</option>
                  <option value="other">Other</option>
                </Select>
              )}
            />
          </Field>

          <Field label="Current Pipeline Status">
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onChange={(e) => field.onChange(e.target.value)}>
                  <option value="new">New</option>
                  <option value="contacted">Contacted</option>
                  <option value="qualified">Qualified</option>
                  <option value="converted">Converted</option>
                  <option value="rejected">Rejected</option>
                </Select>
              )}
            />
          </Field>
        </div>

        {watch("status") === "rejected" && (
          <Field label="Reason for Rejection" required>
            <Input {...register("rejected_reason")} placeholder="Specify the reason context..." />
          </Field>
        )}

        <div className="flex items-center justify-end gap-2 border-t border-black/8 pt-4">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : isEdit ? (
              "Update Contact"
            ) : (
              "Initialize Lead"
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
