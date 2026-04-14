"use client";

import { ReactNode } from "react";

interface ResponsiveViewProps {
  desktop: ReactNode;
  mobile: ReactNode;
  className?: string;
}

export function ResponsiveView({ desktop, mobile, className }: ResponsiveViewProps) {
  return (
    <div>
      <div className="hidden md:block">{desktop}</div>
      <div className="md:hidden h-full space-y-4">{mobile}</div>
    </div>
  );
}
