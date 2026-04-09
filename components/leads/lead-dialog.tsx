"use client";

import { useState, useEffect } from "react";
import { useForm, Resolver, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { leadSchema } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import {
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/core";
import { Label } from "@/components/ui/core";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { User, Phone, Mail, Loader2, Trash } from "lucide-react";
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
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-background border-2 border-slate-900 shadow-[12px_12px_0px_0px_rgba(0,0,0,0.1)] rounded-none p-0 overflow-hidden">
        <DialogHeader className="p-6 bg-white border-b border-border/50">
          <DialogTitle className="text-2xl font-bold font-serif">
            {isEdit ? "Update Lead Credentials" : "Initialize New Lead"}
          </DialogTitle>
          <DialogDescription className="text-slate-400">
            {isEdit
              ? "Modify the contact information for this conversion record."
              : "Capture primary details to start a new sales journey."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="px-8 py-4 space-y-6">
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
              Full name
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <Input
                {...register("name")}
                placeholder="Enter full name"
                className="pl-10 h-12 rounded-none border-slate-200 focus:border-slate-900 transition-colors bg-slate-50/10"
                required
              />
            </div>
            {errors.name && (
              <p className="text-xs text-red-500 font-bold">{errors.name.message as string}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Phone number <span className="text-slate-300 italic">(Without +91)</span>
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <Input
                  {...register("phone")}
                  placeholder="9876543210"
                  className="pl-10 h-12 rounded-none border-slate-200 focus:border-slate-900 transition-colors bg-slate-50/10"
                  required
                />
              </div>
              {errors.phone && (
                <p className="text-xs text-red-500 font-bold">{errors.phone.message as string}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Email Address (Optional)
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <Input
                  {...register("email")}
                  placeholder="client@example.com"
                  className="pl-10 h-12 rounded-none border-slate-200 focus:border-slate-900 transition-colors bg-slate-50/10"
                />
              </div>
              {errors.email && (
                <p className="text-xs text-red-500 font-bold">{errors.email.message as string}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Acquisition Source
              </Label>
              <Controller
                name="source"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-12 rounded-sm border-slate-200 uppercase text-[11px] font-bold tracking-widest bg-slate-50/10">
                      <SelectValue placeholder="Social Ads" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="facebook_ads">Facebook Ads</SelectItem>
                      <SelectItem value="whatsapp">WhatsApp</SelectItem>
                      <SelectItem value="referral">Referral</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Current Pipeline Status
              </Label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-12 rounded-sm border-slate-200 uppercase text-[11px] font-bold tracking-widest bg-slate-50/10">
                      <SelectValue placeholder="Pipeline Phase" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="contacted">Contacted</SelectItem>
                      <SelectItem value="qualified">Qualified</SelectItem>
                      <SelectItem value="converted">Converted</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          {watch("status") === "rejected" && (
            <div className="space-y-2 pt-4 border-t border-slate-100">
              <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                Reason for Rejection *
              </Label>
              <Input
                {...register("rejected_reason")}
                placeholder="Specify the reason context..."
                className="h-12 rounded-none border-slate-200 focus:border-slate-900 transition-colors bg-slate-50/10"
              />
            </div>
          )}

          <DialogFooter className="pt-6 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-slate-100 mt-6 pt-6">
            <div className="flex w-full md:w-auto" />
            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                className="text-slate-400"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading} size="lg" className="min-w-[140px]">
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : isEdit ? (
                  "Update Contact"
                ) : (
                  "Initialize Lead"
                )}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
