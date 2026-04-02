"use client";

import { cn } from "@/lib/utils";

type BadgeVariant = "purple" | "yellow" | "blue" | "pink" | "green" | "zinc" | "red";

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}

export function StatusBadge({ label, variant = "zinc", className, dot = true }: StatusBadgeProps) {
  const variants: Record<BadgeVariant, string> = {
    purple: "bg-[#F3E8FF] text-[#7C3AED] border-[#7C3AED]/10",
    yellow: "bg-[#FEF3C7] text-[#D97706] border-[#D97706]/10",
    blue: "bg-[#E0F2FE] text-[#0284C7] border-[#0284C7]/10",
    pink: "bg-[#FCE7F3] text-[#DB2777] border-[#DB2777]/10",
    green: "bg-[#DCFCE7] text-[#16A34A] border-[#16A34A]/10",
    zinc: "bg-zinc-100 text-zinc-900 border-zinc-200",
    red: "bg-[#FEE2E2] text-[#DC2626] border-[#DC2626]/10",
  };

  const dotColors: Record<BadgeVariant, string> = {
    purple: "bg-[#7C3AED]",
    yellow: "bg-[#D97706]",
    blue: "bg-[#0284C7]",
    pink: "bg-[#DB2777]",
    green: "bg-[#16A34A]",
    zinc: "bg-zinc-400",
    red: "bg-[#DC2626]",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border",
        variants[variant],
        className
      )}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full", dotColors[variant])} />}
      {label}
    </div>
  );
}
