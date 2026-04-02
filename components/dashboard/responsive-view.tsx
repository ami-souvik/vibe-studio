"use client";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface ResponsiveViewProps {
  desktop: ReactNode;
  mobile: ReactNode;
  className?: string;
}

export function ResponsiveView({ desktop, mobile, className }: ResponsiveViewProps) {
  return (
    <div className={cn("w-full h-full", className)}>
      <div className="hidden md:block h-full">{desktop}</div>
      <div className="md:hidden h-full space-y-4">{mobile}</div>
    </div>
  );
}
