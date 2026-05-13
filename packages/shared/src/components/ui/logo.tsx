import { cn } from "../../lib/utils";
import { AgentTreeVector } from "./agent-tree-vector";

interface LogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  invert?: boolean;
  containerCn?: string;
  textCn?: string;
  showText?: boolean;
}

export function AppLogo({ size = "md", invert, containerCn, textCn, showText = true }: LogoProps) {
  const containerSizes = {
    sm: "size-8",
    md: "size-9",
    lg: "size-11",
    xl: "size-12",
  };

  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
    xl: "text-3xl",
  };

  return (
    <div className={cn("flex items-center gap-3 group", containerCn)}>
      <div
        className={cn(
          containerSizes[size],
          "rounded-lg flex items-center justify-center transition-all duration-500 group-hover:scale-110",
          invert ? "bg-stone-900 text-white" : "bg-white shadow-sm shadow-stone-900/10"
        )}
      >
        <AgentTreeVector size={size} />
      </div>
      {showText && (
        <span
          className={cn(
            textSizes[size],
            "font-semibold tracking-tight text-stone-900 transition-all duration-300 group-hover:translate-x-0.5",
            textCn
          )}
        >
          Atelier.
        </span>
      )}
    </div>
  );
}
