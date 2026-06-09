import clsx from "clsx";
import { twMerge } from "tailwind-merge";
import React from "react";

export const cn = (...args: (string | undefined | null | false)[]) => twMerge(clsx(args));

import { Slot } from "radix-ui";

// Basic Card
export function Card({
  className,
  asChild = false,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "div";
  return (
    <Comp
      className={cn(
        "border border-[#2A2D3E] bg-[#1A1D2B] text-[#F0F2FA] overflow-hidden",
        className
      )}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-row items-center justify-between px-6 py-3 border-b border-[#2A2D3E]",
        className
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn(
        "text-base font-black tracking-[-0.02em] text-[#F0F2FA] leading-none",
        className
      )}
      {...props}
    />
  );
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("px-6 py-4", className)} {...props} />;
}

export function CardDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-xs font-medium text-[#9498B8] mt-1", className)} {...props} />;
}

// Label
export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("text-xs font-semibold text-[#9498B8] select-none", className)}
      {...props}
    />
  );
}

// Input
export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full border border-[#2A2D3E] bg-[#0D0F1A] px-4 py-2 text-sm text-[#F0F2FA] font-medium transition-all focus:outline-none focus:border-[var(--accent-default)] placeholder:text-[#5C6080] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

// Select (Basic)
export * from "./select";

// Checkbox
export const Checkbox = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => {
  return (
    <input
      type="checkbox"
      className={cn(
        "h-4 w-4 rounded border border-[#363A52] bg-[#212436] text-[var(--accent-default)] focus:ring-[var(--accent-default)]/20 transition-all cursor-pointer",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Checkbox.displayName = "Checkbox";

// Textarea
export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[100px] w-full border border-[#2A2D3E] bg-[#0D0F1A] px-4 py-3 text-sm text-[#F0F2FA] font-medium transition-all focus:outline-none focus:border-[var(--accent-default)] placeholder:text-[#5C6080] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";

// ─── Section ────────────────────────────────────────────────────────────────
// Editorial Sanity-inspired replacement for Card

export function Section({ children, className }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("border border-[#2A2D3E] bg-[#0D0F1A] overflow-hidden", className)}>
      {children}
    </div>
  );
}

interface SectionHeaderProps {
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export function SectionHeader({
  icon,
  title,
  description,
  actions,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between px-4 py-2 border-b border-[#2A2D3E] border-l-[3px] border-l-[#F05722]",
        className
      )}
    >
      <div className="flex items-center gap-3">
        {icon && (
          <div className="size-7 bg-[#1A1D2B] border border-[#2A2D3E] flex items-center justify-center text-[#5C6080] shrink-0">
            {icon}
          </div>
        )}
        <div>
          {typeof title === "string" ? (
            <h3 className="text-sm font-black tracking-[-0.01em] text-[#F0F2FA]">{title}</h3>
          ) : (
            title
          )}
          {description && (
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#5C6080] mt-0.5">
              {description}
            </p>
          )}
        </div>
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function SectionContent({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("px-6 py-5", className)} {...props}>
      {children}
    </div>
  );
}
