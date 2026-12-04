"use client";

import { Badge, type BadgeTone } from "@polaris-frame/ui";
import { cn } from "@/lib/utils";

type BadgeVariant = "purple" | "yellow" | "blue" | "pink" | "green" | "zinc" | "red";

interface StatusBadgeProps {
  label: string;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}

const VARIANT_TO_TONE: Record<BadgeVariant, BadgeTone> = {
  purple: "info",
  yellow: "warning",
  blue: "info",
  pink: "neutral",
  green: "success",
  zinc: "neutral",
  red: "critical",
};

const DOT_COLORS: Record<BadgeVariant, string> = {
  purple: "bg-[#7C3AED]",
  yellow: "bg-[#92400e]",
  blue: "bg-[#0d5c82]",
  pink: "bg-[#DB2777]",
  green: "bg-[#166534]",
  zinc: "bg-[#616161]",
  red: "bg-[#b91c1c]",
};

export function StatusBadge({ label, variant = "zinc", className, dot = true }: StatusBadgeProps) {
  const extraClass =
    variant === "purple"
      ? "bg-[#F3E8FF] text-[#7C3AED]"
      : variant === "pink"
        ? "bg-[#FCE7F3] text-[#DB2777]"
        : "";

  return (
    <Badge tone={VARIANT_TO_TONE[variant]} className={cn("gap-1.5", extraClass, className)}>
      {dot && <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", DOT_COLORS[variant])} />}
      {label}
    </Badge>
  );
}
