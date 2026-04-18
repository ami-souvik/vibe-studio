import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: ReactNode;
  description?: string;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function PageHeader({ title, description, actions, className, children }: PageHeaderProps) {
  return (
    <div className={cn("mb-10 w-full", className)}>
      <div className="md:flex justify-between items-start gap-4 space-y-4 md:space-y-0">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight leading-tight text-[#111827]">
            {title}
          </h1>
          {description && (
            <p className="font-medium text-slate-400 text-sm md:text-base leading-relaxed">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap gap-3 shrink-0">{actions}</div>}
      </div>
      {children && <div>{children}</div>}
    </div>
  );
}
