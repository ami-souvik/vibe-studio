"use client";
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "cursor-pointer focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-lg border border-transparent bg-clip-padding font-bold uppercase tracking-widest text-[10px] inline-flex items-center justify-center whitespace-nowrap transition-all disabled:pointer-events-none disabled:opacity-30 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none shrink-0 [&_svg]:shrink-0 outline-none select-none",
  {
    variants: {
      variant: {
        default: "bg-stone-900 text-white hover:bg-stone-800 shadow-none border-none rounded-lg",
        solid: "bg-stone-900 text-white hover:bg-stone-800 shadow-none",
        outline: "border-2 border-stone-900 bg-transparent hover:bg-stone-900/5 text-stone-900",
        secondary: "bg-secondary text-white hover:bg-secondary/80",
        ghost: "hover:bg-stone-900/10 text-stone-900/70 hover:text-stone-900",
        destructive: "bg-destructive/10 hover:bg-destructive/20 text-destructive",
        link: "text-stone-900 underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-8 gap-2",
        xs: "h-7 px-3 text-[8px] tracking-normal",
        sm: "h-9 px-4 text-[9px]",
        lg: "h-14 px-12 text-[12px] tracking-[0.2em]",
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
