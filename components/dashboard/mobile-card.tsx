"use client";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { Card } from "@polaris-frame/ui";
import { ChevronRight } from "lucide-react";

interface MobileCardProps {
  title: ReactNode;
  subtitle?: ReactNode;
  status?: ReactNode;
  details?: { label: string; value: ReactNode }[];
  actions?: ReactNode;
  onClick?: () => void;
  className?: string;
  headerIcon?: ReactNode;
}

export function MobileCard({
  title,
  subtitle,
  status,
  details,
  actions,
  onClick,
  className,
  headerIcon,
}: MobileCardProps) {
  return (
    <Card
      padded={false}
      className={cn("overflow-hidden transition-transform active:scale-[0.98]", className)}
    >
      <div onClick={onClick}>
        {/* Card Header */}
        <div className="flex items-start justify-between border-b border-black/8 p-4">
          <div className="flex items-center gap-3">
            {headerIcon && (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f2f2f2]">
                {headerIcon}
              </div>
            )}
            <div className="space-y-0.5">
              <div className="font-semibold leading-tight text-[#101010]">{title}</div>
              {subtitle && <div className="text-xs font-medium text-[#616161]">{subtitle}</div>}
            </div>
          </div>
          {status}
        </div>

        {/* Card Body */}
        {details && details.length > 0 && (
          <div className="grid grid-cols-2 gap-x-2 gap-y-4 p-4">
            {details.map((detail, i) => (
              <div key={i} className="space-y-1">
                <div className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#616161]">
                  {detail.label}
                </div>
                <div className="text-[13px] font-semibold text-[#101010]">{detail.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Card Footer */}
        <div className="flex items-center justify-between border-t border-black/8 bg-[#f7f7f7] p-3.5">
          <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
            {actions}
          </div>
          {onClick && (
            <div className="flex items-center gap-1 text-xs font-semibold text-[#616161]">
              View Details <ChevronRight className="h-3 w-3" />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
