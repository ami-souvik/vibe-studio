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
        "rounded-2xl border border-slate-100 shadow-sm overflow-hidden active:scale-[0.98] transition-transform",
        className
      )}
      onClick={onClick}
    >
      <CardContent className="p-0">
        {/* Card Header */}
        <div className="p-4 flex justify-between items-start border-b border-slate-50">
          <div className="flex items-center gap-3">
            {headerIcon && (
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center shrink-0">
                {headerIcon}
              </div>
            )}
            <div className="space-y-0.5">
              <div className="font-bold text-slate-900 leading-tight">{title}</div>
              {subtitle && <div className="text-xs text-slate-400 font-medium">{subtitle}</div>}
            </div>
          </div>
          {status}
        </div>

        {/* Card Body */}
        {details && details.length > 0 && (
          <div className="p-4 grid grid-cols-2 gap-y-4 gap-x-2">
            {details.map((detail, i) => (
              <div key={i} className="space-y-1">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {detail.label}
                </div>
                <div className="text-sm font-semibold text-slate-700">{detail.value}</div>
              </div>
            ))}
          </div>
        )}

        {/* Card Footer */}
        <div className="p-4 bg-slate-50/50 flex justify-between items-center border-t border-slate-50">
          <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
            {actions}
          </div>
          {onClick && (
            <div className="text-xs font-bold text-slate-400 flex items-center gap-1">
              View Details <ChevronRight className="w-3 h-3" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
