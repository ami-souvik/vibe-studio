"use client";

import { cn } from "@/lib/utils";
import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/core";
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
      className={cn(
        "rounded-2xl border border-[#2A2D3E] shadow-sm overflow-hidden active:scale-[0.98] transition-transform",
        className
      )}
      onClick={onClick}
    >
      <CardContent className="p-0">
        {/* Card Header */}
        <div className="p-4 flex justify-between items-start border-b border-[#2A2D3E]">
          <div className="flex items-center gap-3">
            {headerIcon && (
              <div className="w-10 h-10 rounded-xl bg-[#212436] flex items-center justify-center shrink-0">
                {headerIcon}
              </div>
            )}
            <div className="space-y-0.5">
              <div className="font-semibold text-[#F0F2FA] leading-tight">{title}</div>
              {subtitle && <div className="text-xs text-[#9498B8] font-medium">{subtitle}</div>}
            </div>
          </div>
          {status}
        </div>

        {/* Card Body */}
        {details && details.length > 0 && (
          <div className="p-4 grid grid-cols-2 gap-y-4 gap-x-2">
            {details.map((detail, i) => (
              <div key={i} className="space-y-1">
                <div className="text-[10px] font-bold text-[#9498B8] uppercase tracking-widest">
                  {detail.label}
                </div>
                <div className="text-sm font-semibold text-[#F0F2FA]">{detail.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Card Footer */}
        <div className="p-4 bg-[#212436]/50 flex justify-between items-center border-t border-[#2A2D3E]">
          <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
            {actions}
          </div>
          {onClick && (
            <div className="text-xs font-bold text-[#9498B8] flex items-center gap-1">
              View Details <ChevronRight className="w-3 h-3" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
