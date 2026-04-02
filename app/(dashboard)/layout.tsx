"use client";

import { useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import {
  FileText,
  Settings,
  LogOut,
  Menu,
  X,
  Package,
  LucideIcon,
  LayoutGrid,
  Loader2,
  User,
  CreditCard,
  MapPin,
  ClipboardList,
  Plus,
  HelpCircle,
  LayoutDashboard,
  FileCode,
  PieChart,
  Bookmark,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SettingsDialog } from "@/components/settings-dialog";
import { AgenticChatPanel } from "@/components/agentic-chat";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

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

  // Close mobile menu on route change
  useEffect(() => {
    if (isMobileMenuOpen) {
      const timer = setTimeout(() => setIsMobileMenuOpen(false), 0);
      return () => clearTimeout(timer);
    }
  }, [pathname, isMobileMenuOpen]);

  if (status === "loading") {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#F8F9FB]">
        <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
      </div>
    );
  }

  if (!session) return null;

  const isAdmin = session?.user?.role?.toLowerCase() === "admin";

  const allNavItems = [
    { label: "Tasks", title: "Tasks", icon: ClipboardList, href: "/tasks" },
    { label: "Leads", title: "Leads", icon: User, href: "/leads" },
    { label: "Site Visits", title: "Site Visits", icon: MapPin, href: "/site-visit" },
    { label: "Projects", title: "Projects", icon: FileText, href: "/projects" },
    { label: "Quotations", title: "Quotations", icon: FileText, href: "/quotation" },
    { label: "Payments", title: "Payments", icon: CreditCard, href: "/payments" },
    { label: "Vendors", title: "Vendors", icon: Package, href: "/vendors" },
    { label: "Inventory", title: "Inventory", icon: LayoutGrid, href: "/inventory" },
    { label: "Master List", title: "Master List", icon: Package, href: "/master-list" },
  ];

  const filteredNavItems = allNavItems.filter((item) => {
    if (isAdmin) return true;
    return ["Dashboard", "Tasks", "Leads", "Site Visits", "Projects"].includes(item.label);
  });

  const footerNavItems = [
    { label: "Help Center", icon: HelpCircle, href: "#" },
    { label: "Account Settings", icon: Settings, href: "#" },
  ];

  const renderNavItem = (item: { href: string; icon: LucideIcon; label: string }) => {
    const Icon = item.icon;
    const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

    const content = (
      <Link
        key={item.label}
        href={item.href}
        className={cn(
          "flex items-center group p-2 text-sm font-medium transition-all rounded-sm",
          isActive
            ? "bg-zinc-100 text-zinc-900 border-none shadow-none"
            : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900",
          isCollapsed ? "justify-center" : "justify-between"
        )}
      >
        <div className="flex items-center gap-2">
          <Icon
            className={cn(
              "h-4 w-4 shrink-0 transition-colors",
              isActive ? "text-zinc-900" : "text-zinc-400 group-hover:text-zinc-900"
            )}
          />
          {!isCollapsed && <span>{item.label}</span>}
        </div>
        {!isCollapsed && item.label === "Templates" && (
          <ChevronDown className="h-3.5 w-3.5 text-zinc-400 group-hover:text-zinc-900" />
        )}
      </Link>
    );

    if (isCollapsed) {
      return (
        <TooltipProvider key={item.label} delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>{content}</TooltipTrigger>
            <TooltipContent side="right" className="font-medium bg-slate-900 text-white border-0">
              {item.label}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return content;
  };

  return (
    <div className="flex h-screen bg-[#F8F9FB] overflow-hidden font-sans">
      {/* Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col bg-white border-r border-slate-100/50 shrink-0 sticky top-0 h-full transition-all duration-300 ease-in-out relative group/sidebar",
          isCollapsed ? "w-16" : "w-52"
        )}
      >
        {/* Full-height Collapse Toggle Handle */}
        <div
          className="absolute right-0 top-0 w-2 h-full cursor-pointer z-50 flex items-center justify-center py-4"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <div className="w-1 h-[90%] bg-zinc-200/50 rounded-full opacity-0 group-hover/sidebar:opacity-100 transition-opacity flex items-center justify-center">
            {/* Small Indicator Icon */}
            <div className="absolute right-[-6px] bg-white border border-zinc-200 rounded-full p-0.5 shadow-sm">
              {isCollapsed ? (
                <ChevronRight className="w-3 h-3 text-zinc-400" />
              ) : (
                <ChevronLeft className="w-3 h-3 text-zinc-400" />
              )}
            </div>
          </div>
        </div>

        <div className={cn("p-4 flex flex-col h-full", isCollapsed && "px-2")}>
          {/* Logo */}
          <div
            className={cn(
              "flex items-center justify-between border-b pb-3 mb-2",
              isCollapsed && "justify-center px-0 border-0"
            )}
          >
            <Link href="/" className="flex items-center gap-2 font-bold text-xl">
              <Package className="h-6 w-6 text-primary" />
              {!isCollapsed && <span>Atelier</span>}
            </Link>
          </div>

          {/* Main Nav */}
          <nav className="flex-1 space-y-1">
            {filteredNavItems.map((item) => renderNavItem(item))}
          </nav>

          {/* Footer Nav */}
          <div className="mt-auto pt-6 space-y-1 border-t border-slate-100/50">
            {footerNavItems.map((item) => {
              const content = (
                <Link
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 p-2 text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors rounded-sm hover:bg-zinc-50",
                    isCollapsed && "justify-center"
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {!isCollapsed && <span>{item.label}</span>}
                </Link>
              );

              if (isCollapsed) {
                return (
                  <TooltipProvider key={item.label} delayDuration={0}>
                    <Tooltip>
                      <TooltipTrigger asChild>{content}</TooltipTrigger>
                      <TooltipContent
                        side="right"
                        className="font-medium bg-slate-900 text-white border-0"
                      >
                        {item.label}
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                );
              }

              return content;
            })}
          </div>

          {/* User Profile */}
          <div className="mt-4 pt-4 border-t border-slate-100/50">
            <div
              className={cn(
                "flex items-center justify-between group p-2 rounded-sm hover:bg-zinc-50 transition-all",
                isCollapsed && "justify-center px-0"
              )}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Avatar className="h-9 w-9 rounded-full ring-2 ring-zinc-50 shrink-0">
                  <AvatarImage
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${session?.user?.email}`}
                  />
                  <AvatarFallback className="bg-zinc-100 text-zinc-900 text-xs font-bold">
                    {session?.user?.name?.[0] || "U"}
                  </AvatarFallback>
                </Avatar>
                {!isCollapsed && (
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-semibold text-zinc-900 truncate">
                      {session?.user?.name || "User"}
                    </span>
                  </div>
                )}
              </div>
              {!isCollapsed && (
                <div className="flex flex-col gap-0.5 shrink-0">
                  <div className="w-1.5 h-1.5 bg-zinc-200 rounded-full group-hover:bg-zinc-400" />
                  <div className="w-1.5 h-1.5 bg-zinc-200 rounded-full group-hover:bg-zinc-400" />
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b sticky top-0 z-40 w-full">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-zinc-900"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-lg text-zinc-900 text-foreground"
          >
            <div className="bg-zinc-900 p-1.5 rounded-lg text-white">
              <Package className="h-4 w-4" />
            </div>
            <span>Vibe Studio</span>
          </Link>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/20 z-40 backdrop-blur-sm transition-all"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Drawer Content */}
      <aside
        className={cn(
          "md:hidden fixed inset-y-0 left-0 w-[280px] bg-white z-50 transform transition-transform duration-300 ease-in-out shadow-2xl flex flex-col p-6",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center gap-2 font-bold text-xl text-zinc-900 mb-8">
          <div className="bg-zinc-900 p-2 rounded-lg text-white">
            <Package className="h-5 w-5" />
          </div>
          <span>Vibe Studio</span>
        </div>
        <nav className="space-y-1 flex-1">
          {filteredNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-colors",
                (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href))
                  ? "bg-zinc-100 text-zinc-900"
                  : "text-zinc-500 hover:bg-zinc-50"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto border-t border-slate-100 pt-4 flex flex-col gap-4">
          {footerNavItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center gap-3 px-4 py-2 text-sm font-medium text-zinc-500"
            >
              <item.icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          ))}
          <div className="flex items-center justify-between p-2">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${session?.user?.email}`}
                />
                <AvatarFallback className="bg-zinc-100 text-zinc-900 font-bold">
                  {session?.user?.name?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <span className="text-sm font-semibold text-zinc-900 truncate">
                {session?.user?.name || "User"}
              </span>
            </div>
            <Button variant="ghost" size="icon" onClick={() => signOut()}>
              <LogOut className="h-5 w-5 text-zinc-400 hover:text-red-500" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-y-auto overflow-x-hidden h-full">
        <div className="p-4 h-full flex flex-col">
          <div className="bg-white rounded-[24px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100/50 flex-1 flex flex-col overflow-hidden">
            <div className="p-4 md:p-6 flex-1 overflow-y-auto">{children}</div>
          </div>
        </div>
      </main>
      <AgenticChatPanel />
    </div>
  );
}
