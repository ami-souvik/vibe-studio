"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AgenticChatPanel } from "@/components/agentic-chat";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { AccentProvider } from "@/components/accent-provider";

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsMobileMenuOpen(false);
  }

  if (status === "loading") {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-black">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--accent-default)]" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <AccentProvider>
      <div className="flex flex-col md:flex-row h-screen overflow-hidden font-sans">
        {/* Desktop Sidebar */}
        <DashboardSidebar />

        {/* Main Content */}
        <main className="flex-1 min-h-0 overflow-hidden flex flex-col bg-black">{children}</main>

        <AgenticChatPanel />

        {/* Mobile Menu Backdrop */}
        {isMobileMenuOpen && (
          <div
            className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-[190] animate-in fade-in"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </div>
    </AccentProvider>
  );
}
