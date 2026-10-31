"use client";

import { useEffect, useState } from "react";
import { useSession } from "@/lib/auth/auth-client";
import { usePathname, useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { AgenticChatPanel } from "@/components/agentic-chat";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { AccentProvider } from "@/components/accent-provider";

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [session, isPending, router]);

  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setIsMobileMenuOpen(false);
  }

  if (isPending) {
    return (
      <div className="flex h-screen w-full bg-black overflow-hidden">
        {/* Sidebar skeleton */}
        <div className="hidden md:flex w-[220px] shrink-0 bg-[#13161F] border-r border-[#2A2D3E] h-full flex-col p-4 gap-3">
          <Skeleton className="h-8 w-28 mb-4" />
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-full rounded-xl" />
          ))}
        </div>
        {/* Main content skeleton */}
        <div className="flex-1 p-6 space-y-6">
          <div className="flex items-center justify-between">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-9 w-28 rounded-full" />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Skeleton className="h-64 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <AccentProvider>
      <div className="flex flex-col md:flex-row h-screen overflow-hidden font-sans">
        {/* Desktop Sidebar */}
        <DashboardSidebar />

        {/* Main Content — pb-16 keeps content above the mobile bottom nav */}
        <main className="flex-1 min-h-0 overflow-y-auto bg-black pb-16 md:pb-0">{children}</main>

        <AgenticChatPanel />
        <MobileNav />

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
