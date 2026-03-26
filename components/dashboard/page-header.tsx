import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
    title: string;
    description?: string;
    actions?: ReactNode;
    className?: string;
    children?: ReactNode; // For additional content like stats or meta-info below subtitle
}

export function PageHeader({ title, description, actions, className, children }: PageHeaderProps) {
    return (
        <div className={cn("border-b-2 border-slate-900 pb-4 mb-4 w-full", className)}>
            <div className="md:flex justify-between items-end max-md:space-y-6">
                <div>
                    <h1 className="text-3xl font-black tracking-tight text-slate-900">
                        {title}
                    </h1>
                    {description && (
                        <p className="text-muted-foreground text-sm md:text-base leading-relaxed">
                            {description}
                        </p>
                    )}
                </div>
                {actions && (
                    <div className="flex flex-wrap gap-3">
                        {actions}
                    </div>
                )}
            </div>
            {children && (
                <div className="mt-4">
                    {children}
                </div>
            )}
        </div>
    );
}
