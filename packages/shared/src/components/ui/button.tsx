"use client";
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";

import { cn } from "../../lib/utils";

const buttonVariants = cva(
  "cursor-pointer focus-visible:ring-2 focus-visible:ring-[#3D6FFF]/50 aria-invalid:ring-[#F87171]/20 aria-invalid:border-[#F87171] border border-transparent font-medium text-sm inline-flex items-center justify-center whitespace-nowrap transition-all duration-150 disabled:pointer-events-none disabled:opacity-40 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none shrink-0 [&_svg]:shrink-0 outline-none select-none",
  {
    variants: {
      variant: {
        default: "bg-[#3D6FFF] text-white hover:bg-[#5480FF] shadow-none border-none",
        solid: "bg-[#3D6FFF] text-white hover:bg-[#5480FF] shadow-none",
        outline: "border border-[#363A52] bg-transparent hover:bg-[#212436] text-[#F0F2FA]",
        secondary: "bg-[#212436] text-[#F0F2FA] hover:bg-[#272A3D] border border-[#2A2D3E]",
        ghost: "hover:bg-[#212436] text-[#9498B8] hover:text-[#F0F2FA] border-none",
        destructive: "bg-[#2E1A1A]/50 hover:bg-[#2E1A1A] text-[#F87171] border border-[#5C2020]/30",
        link: "text-[#7FA3FF] underline-offset-4 hover:underline border-none",
      },
      size: {
        default: "h-8 px-5 gap-2",
        xs: "h-7 px-3 text-xs gap-2",
        sm: "h-9 px-4 text-sm gap-2",
        lg: "h-11 px-8 text-base gap-2",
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
