"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function AgenticChatPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const [creating, setCreating] = useState(false);

  // Hide FAB when already on the assistant page
  if (pathname.startsWith("/assistant")) return null;

  const handleOpen = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const res = await fetch("/api/chat/sessions", { method: "POST" });
      const data = await res.json();
      router.push(`/assistant?session=${data.id}`);
    } catch {
      router.push("/assistant");
    } finally {
      setCreating(false);
    }
  };

  return (
    <button
      onClick={handleOpen}
      disabled={creating}
      className={cn(
        "fixed bottom-8 right-8 z-[65] h-14 w-14 rounded-full flex items-center justify-center",
        "bg-[#F05722] text-white shadow-[0_0_24px_rgba(240,87,34,0.4)]",
        "hover:scale-105 active:scale-95 transition-all duration-200",
        creating && "opacity-70 cursor-not-allowed"
      )}
    >
      <Sparkles className={cn("h-5 w-5", creating && "animate-pulse")} />
    </button>
  );
}
