import clsx, { ClassValue } from "clsx";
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
        "rounded-[24px] border-4 border-slate-100 bg-white shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden",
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
        "flex flex-row items-center justify-between px-6 py-2 border-b border-slate-50",
        className
      )}
      {...props}
    />
  );
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-lg font-bold text-zinc-900 tracking-tight leading-none", className)}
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
  return (
    <p
      className={cn(
        "text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1",
        className
      )}
      {...props}
    />
  );
}

// Label
export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "text-[10px] font-black uppercase tracking-[0.05em] text-slate-400 select-none",
        className
      )}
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
        "flex h-12 w-full rounded-sm border border-slate-200 bg-white px-5 py-3 text-[13px] font-medium transition-all focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/[0.03] placeholder:text-slate-300 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Input.displayName = "Input";

// Select (Basic)
export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => {
  return (
    <select
      className={cn(
        "flex h-12 w-full items-center justify-between rounded-sm border border-slate-200 bg-white px-5 py-3 text-[13px] font-medium transition-all focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/[0.03] disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    >
      {children}
    </select>
  );
});
Select.displayName = "Select";

// Checkbox
export const Checkbox = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => {
  return (
    <input
      type="checkbox"
      className={cn(
        "h-5 w-5 rounded-md border-2 border-slate-200 text-zinc-900 focus:ring-zinc-900 focus:ring-offset-2 transition-all cursor-pointer",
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
        "flex min-h-[120px] w-full rounded-xl border border-slate-200 bg-white px-5 py-4 text-[13px] font-medium transition-all focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/[0.03] placeholder:text-slate-300 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = "Textarea";
