"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AgenticChatPanel } from "@/components/agentic-chat";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";

export default function Layout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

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
      <div className="flex h-screen w-full items-center justify-center bg-[#F8F9FB]">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="flex flex-col md:flex-row h-screen bg-white overflow-hidden font-sans">
      {/* Desktop Sidebar */}
      <DashboardSidebar />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto min-h-0 transition-all duration-300 lg:m-4 lg:mb-4 lg:ml-0 bg-white lg:rounded-[24px] lg:border-4 lg:border-stone-200/50">
        {children}
      </main>
      <AgenticChatPanel />

      {/* Mobile Menu Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-zinc-900/10 backdrop-blur-md z-[190] animate-in fade-in"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
