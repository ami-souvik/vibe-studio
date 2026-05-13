import { cn } from "../../lib/utils";

export function AgentTreeVector({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const iconSizes: Record<"sm" | "md" | "lg" | "xl", string> = {
    sm: "size-5",
    md: "size-6",
    lg: "size-7",
    xl: "size-8",
  };

  return (
    <svg
      viewBox="42 126 428 344"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(iconSizes[size as keyof typeof iconSizes], className)}
    >
      <g stroke="currentColor" strokeWidth="42" strokeLinejoin="round" strokeLinecap="round">
        <path d="M64 448 L256 148 L448 448 Z" />
        <path d="M172 448 L332 284" />
        <path d="M304 448 L384 364" />
      </g>
    </svg>
  );
}
