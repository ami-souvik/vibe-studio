import clsx, { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import React from 'react';

export const cn = (...args: (string | undefined | null | false)[]) => twMerge(clsx(args));

import { Slot } from "radix-ui";

// Basic Card
export function Card({ className, asChild = false, ...props }: React.HTMLAttributes<HTMLDivElement> & { asChild?: boolean }) {
    const Comp = asChild ? Slot.Root : "div"
    return <Comp className={cn("rounded-none border bg-card text-card-foreground shadow-none overflow-hidden", className)} {...props} />
}

export function CardHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn("flex flex-col space-y-1.5 px-6 py-5 border-b", className)} {...props} />
}

export function CardTitle({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
    return <h3 className={cn("text-xs font-bold uppercase tracking-[0.2em] leading-none", className)} {...props} />
}

export function CardContent({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={cn("px-6 py-6", className)} {...props} />
}

export function CardDescription({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
    return <p className={cn("text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1", className)} {...props} />
}

// Input
export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    ({ className, type = "text", ...props }, ref) => {
        return (
            <input
                type={type}
                className={cn(
                    "flex h-11 w-full rounded-none border border-slate-200 bg-white px-4 py-2 text-sm transition-all focus-visible:outline-none focus:border-primary focus:ring-1 focus:ring-primary/10 placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-50",
                    className
                )}
                ref={ref}
                {...props}
            />
        )
    }
)
Input.displayName = "Input"

// Select (Basic)
export const Select = React.forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
    ({ className, children, ...props }, ref) => {
        return (
            <select
                className={cn(
                    "flex h-11 w-full items-center justify-between rounded-none border border-slate-200 bg-white px-4 py-2 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/10 disabled:cursor-not-allowed disabled:opacity-50",
                    className
                )}
                ref={ref}
                {...props}
            >
                {children}
            </select>
        )
    }
)
Select.displayName = "Select"
// Checkbox
export const Checkbox = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
    ({ className, ...props }, ref) => {
        return (
            <input
                type="checkbox"
                className={cn(
                    "h-4 w-4 rounded-none border-slate-300 text-primary focus:ring-primary",
                    className
                )}
                ref={ref}
                {...props}
            />
        )
    }
)
Checkbox.displayName = "Checkbox"

// Textarea
export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
    ({ className, ...props }, ref) => {
        return (
            <textarea
                className={cn(
                    "flex min-h-[100px] w-full rounded-none border border-slate-200 bg-white px-4 py-3 text-sm transition-all focus-visible:outline-none focus:border-primary focus:ring-1 focus:ring-primary/10 placeholder:text-slate-400 disabled:cursor-not-allowed disabled:opacity-50",
                    className
                )}
                ref={ref}
                {...props}
            />
        )
    }
)
Textarea.displayName = "Textarea"
