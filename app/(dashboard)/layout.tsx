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
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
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

  const isAdmin = session?.user?.role?.toLowerCase() === "admin";

  const allNavItems = [
    { label: "Overview", title: "Overview", icon: LayoutGrid, href: "/" },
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
    return ["Overview", "Tasks", "Leads", "Site Visits", "Projects"].includes(item.label);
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
          "flex items-center group p-2 text-[13px] font-bold transition-all rounded-sm",
          isActive
            ? "bg-zinc-100 text-zinc-900 border-none shadow-none"
            : "text-slate-400 hover:bg-slate-50 hover:text-zinc-900",
          isCollapsed ? "justify-center mx-1" : "justify-start px-2"
        )}
      >
        <Icon
          className={cn(
            "h-4 w-4 shrink-0 transition-colors mr-3",
            isActive ? "text-zinc-900" : "text-slate-400 group-hover:text-zinc-900",
            isCollapsed && "mr-0"
          )}
        />
        {!isCollapsed && (
          <span className="uppercase tracking-widest text-[10px]">{item.label}</span>
        )}
      </Link>
    );

    if (isCollapsed) {
      return (
        <TooltipProvider key={item.label} delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>{content}</TooltipTrigger>
            <TooltipContent
              side="right"
              className="font-bold text-[10px] uppercase tracking-widest bg-zinc-900 text-white border-0 py-2 px-3 rounded-lg shadow-xl"
            >
              {item.label}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return content;
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-white overflow-hidden font-sans">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col shrink-0 sticky top-0 h-full transition-all duration-500 ease-in-out relative group/sidebar",
          isCollapsed ? "w-20" : "w-48"
        )}
      >
        {/* Full-height Collapse Toggle Handle on the border */}
        <div
          className="absolute right-0 h-full cursor-pointer z-[100] flex items-center justify-center group/handle"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <div className="w-1.5 h-[40%] mx-1 bg-zinc-100 group-hover/sidebar:h-full group-hover/sidebar:bg-zinc-200 transition-all duration-500 rounded-full flex items-center justify-center relative">
            <div className="absolute opacity-0 group-hover/handle:opacity-100 transition-all duration-300 transform scale-75 group-hover/handle:scale-100 bg-white border border-zinc-100 rounded-full p-1.5 shadow-xl -right-2">
              {isCollapsed ? (
                <ChevronRight className="w-3 h-3 text-zinc-900" />
              ) : (
                <ChevronLeft className="w-3 h-3 text-zinc-900" />
              )}
            </div>
          </div>
        </div>

        <div className={cn("p-4 flex flex-col h-full overflow-hidden")}>
          {/* Logo */}
          <div
            className={cn(
              "flex items-center pb-2 border-b mb-2",
              isCollapsed ? "justify-center" : ""
            )}
          >
            <Link href="/" className="flex items-center gap-3">
              <div className="bg-zinc-900 p-1.5 rounded shadow-lg ring-4 ring-zinc-50">
                <Package className="h-5 w-5 text-white" />
              </div>
              {!isCollapsed && (
                <span className="font-black text-xl tracking-tighter text-zinc-900">Atelier</span>
              )}
            </Link>
          </div>

          {/* Main Nav */}
          <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
            {filteredNavItems.map((item) => renderNavItem(item))}
          </nav>

          {/* Footer & Profile */}
          <div className="mt-auto space-y-6 pt-6 px-2">
            {!isCollapsed && (
              <div className="bg-slate-50 p-4 rounded-3xl space-y-4">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-slate-400 text-center">
                  Atelier Support
                </p>
                <Button className="w-full bg-white text-zinc-900 border border-slate-100 rounded-2xl h-10 text-[10px] font-bold uppercase tracking-widest shadow-sm hover:shadow-md transition-all">
                  Help Center
                </Button>
              </div>
            )}

            <div
              className={cn(
                "flex items-center gap-3 p-3 rounded-[24px] border border-slate-50 bg-white shadow-sm hover:shadow-md transition-all cursor-pointer group",
                isCollapsed && "justify-center px-0 bg-transparent border-none shadow-none"
              )}
            >
              <Avatar className="h-10 w-10 rounded-2xl ring-4 ring-slate-50 shrink-0">
                <AvatarImage
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${session?.user?.email}`}
                />
                <AvatarFallback className="bg-zinc-100 text-zinc-900 text-xs font-bold">
                  {session?.user?.name?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              {!isCollapsed && (
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-[12px] font-black text-zinc-900 truncate uppercase tracking-tight">
                    {session?.user?.name || "User"}
                  </span>
                  <span className="text-[10px] font-bold text-slate-400 capitalize">
                    {session?.user?.role || "Resident"}
                  </span>
                </div>
              )}
              {!isCollapsed && (
                <button
                  onClick={() => signOut()}
                  className="text-slate-300 hover:text-red-500 transition-colors p-1"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-2 bg-white border-b border-slate-100/50 sticky top-0 z-40 w-full shrink-0 shadow-sm">
        <div className="flex items-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-zinc-900 rounded-xl hover:bg-slate-50 h-10 w-10 flex items-center justify-center p-0"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
          <Link href="/" className="flex items-center gap-2.5">
            <div className="bg-zinc-900 p-1.5 rounded text-white shadow-sm">
              <Package className="h-4.5 w-4.5" />
            </div>
            <span className="font-black text-lg tracking-tighter text-zinc-900 leading-none">
              Atelier
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Avatar className="h-10 w-10 rounded-2xl ring-4 ring-slate-50 shrink-0">
            <AvatarImage
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${session?.user?.email}`}
            />
            <AvatarFallback className="bg-zinc-100 text-zinc-900 text-xs font-bold font-black">
              {session?.user?.name?.[0] || "U"}
            </AvatarFallback>
          </Avatar>
        </div>
      </div>

      {/* Mobile Drawer Content */}
      <aside
        className={cn(
          "md:hidden fixed inset-y-0 left-0 w-[300px] bg-white z-[200] transform transition-transform duration-500 ease-in-out shadow-2xl flex flex-col p-4 border-r border-slate-100",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-zinc-900 p-2.5 rounded text-white shadow-lg">
              <Package className="h-6 w-6" />
            </div>
            <span className="font-black text-xl tracking-tighter text-zinc-900">Atelier</span>
          </div>
          <Button variant="ghost" size="icon-sm" onClick={() => setIsMobileMenuOpen(false)}>
            <X className="w-5 h-5 text-slate-400" />
          </Button>
        </div>

        <nav className="space-y-2 flex-1 overflow-y-auto no-scrollbar">
          {filteredNavItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-4 p-3 rounded-sm text-sm font-bold uppercase tracking-widest transition-all",
                (item.href === "/" ? pathname === "/" : pathname.startsWith(item.href))
                  ? "bg-zinc-100 text-zinc-900 shadow-sm"
                  : "text-slate-400 hover:bg-slate-50"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[11px]">{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="mt-auto pt-8 flex flex-col gap-6">
          <div className="flex items-center justify-between bg-slate-50 p-4 rounded-[28px] border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 rounded-2xl ring-4 ring-white shadow-sm">
                <AvatarImage
                  src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${session?.user?.email}`}
                />
                <AvatarFallback className="bg-zinc-100 text-zinc-900 font-bold">
                  {session?.user?.name?.[0] || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-[12px] font-black text-zinc-900 uppercase tracking-tight">
                  {session?.user?.name || "User"}
                </span>
                <span className="text-[10px] font-bold text-slate-400">Account Settings</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => signOut()}
              className="rounded-full hover:text-red-500"
            >
              <LogOut className="h-5 w-5 text-slate-300" />
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-y-auto overflow-x-hidden w-full h-full">
        <div className="p-0 md:p-4 h-full flex flex-col">
          <div className="bg-white rounded-none md:rounded-lg border-0 md:border-4 border-slate-100 flex-1 flex flex-col overflow-hidden">
            <div className="p-4 md:p-6 flex-1 overflow-y-auto overflow-x-hidden no-scrollbar">
              {children}
            </div>
          </div>
        </div>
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
