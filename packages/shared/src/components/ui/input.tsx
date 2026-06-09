import * as React from "react";

import { cn } from "../../lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "bg-[#0D0F1A] border border-[#2A2D3E] focus-visible:border-[var(--primary)] focus-visible:ring-0 h-10 px-4 py-2 text-sm font-medium text-[#F0F2FA] transition-all placeholder:text-[#5C6080] w-full min-w-0 outline-none disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
