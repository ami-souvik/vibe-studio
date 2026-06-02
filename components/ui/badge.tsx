import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest transition-all focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:ring-offset-2 select-none",
  {
    variants: {
      variant: {
        default: "border-transparent bg-zinc-900 text-white shadow hover:bg-zinc-800",
        secondary: "border-transparent bg-slate-100 text-[#F0F2FA] hover:bg-slate-200",
        destructive: "border-transparent bg-red-50 text-red-600 hover:bg-red-100",
        outline: "border border-[#363A52] text-zinc-600 bg-[#1A1D2B]",
        // Editorial status variants from GEMINI.md
        work: "bg-[#F3E8FF] text-[#7C3AED] border-none shadow-none",
        campaign: "bg-[#FEF3C7] text-[#D97706] border-none shadow-none",
        research: "bg-[#E0F2FE] text-[#0284C7] border-none shadow-none",
        study: "bg-[#FCE7F3] text-[#DB2777] border-none shadow-none",
        success: "bg-emerald-50 text-emerald-600 border-none shadow-none",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
