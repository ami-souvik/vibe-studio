import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-[13px] font-bold uppercase tracking-widest transition-all focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer active:scale-95",
  {
    variants: {
      variant: {
        default: "bg-zinc-900 text-white shadow hover:bg-zinc-800",
        solid: "bg-zinc-900 text-white hover:bg-zinc-800",
        outline: "border border-slate-200 bg-white hover:bg-slate-50 text-zinc-900",
        secondary: "bg-slate-100 text-zinc-900 hover:bg-slate-200",
        ghost: "hover:bg-slate-50 text-slate-500 hover:text-zinc-900",
        destructive: "bg-red-50 text-red-600 hover:bg-red-100",
        link: "text-zinc-900 underline-offset-4 hover:underline",
        "zinc-ghost": "bg-slate-50/50 text-zinc-600 hover:bg-slate-100 hover:text-zinc-900",
      },
      size: {
        default: "h-11 px-8",
        xs: "h-7 px-3 text-[10px] tracking-tight",
        sm: "h-9 px-4 text-[11px]",
        lg: "h-14 px-12 text-[14px] tracking-[0.15em]",
        icon: "size-10",
        "icon-sm": "size-8",
        "icon-lg": "size-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot.Root : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
