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
    <div className={cn("mb-8 w-full", className)}>
      <div className="md:flex justify-between items-start gap-4 space-y-4 md:space-y-0">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-black tracking-[-0.02em] leading-tight text-[#F0F2FA]">
            {title}
          </h1>
          {description && (
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#5C6080] mt-1">
              {description}
            </p>
          )}
        </div>
        {actions && <div className="flex flex-wrap gap-3 shrink-0">{actions}</div>}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
