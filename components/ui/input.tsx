import * as React from "react";

import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "bg-white dark:bg-slate-900 border-slate-200 focus-visible:border-primary focus-visible:ring-primary/10 rounded-none h-11 border px-4 py-2 text-sm transition-all placeholder:text-slate-400 w-full min-w-0 outline-none disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
