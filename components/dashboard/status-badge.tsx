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
    purple: "bg-[#2A1A12] text-[#F05722] border-[#F05722]/20",
    yellow: "bg-[#2A2218] text-[#FBBF24] border-[#5C4A20]/40",
    blue: "bg-[#1B2F52] text-[#5CA8FF] border-[#2A4A7A]/40",
    pink: "bg-[#2E1A2A] text-[#F472B6] border-[#5C2A4A]/40",
    green: "bg-[#172E22] text-[#4ADE80] border-[#1E4A30]/40",
    zinc: "bg-[#212436] text-[#9498B8] border-[#363A52]/40",
    red: "bg-[#2E1A1A] text-[#F87171] border-[#5C2020]/40",
  };

  const dotColors: Record<BadgeVariant, string> = {
    purple: "bg-[#F05722]",
    yellow: "bg-[#FBBF24]",
    blue: "bg-[#5CA8FF]",
    pink: "bg-[#F472B6]",
    green: "bg-[#4ADE80]",
    zinc: "bg-[#9498B8]",
    red: "bg-[#F87171]",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] border",
        variants[variant],
        className
      )}
    >
      {dot && <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", dotColors[variant])} />}
      {label}
    </div>
  );
}
