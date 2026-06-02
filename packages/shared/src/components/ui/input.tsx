import * as React from "react";

import { cn } from "../../lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "bg-[#212436] border border-[#363A52] focus-visible:border-[#3D6FFF] focus-visible:ring-2 focus-visible:ring-[#3D6FFF]/20 rounded-xl h-10 px-4 py-2 text-sm text-[#F0F2FA] transition-all placeholder:text-[#5C6080] w-full min-w-0 outline-none disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Input };
