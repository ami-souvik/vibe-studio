"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Settings,
  Package,
  FileText,
  LogOut,
  LayoutGrid,
  User,
  CreditCard,
  MapPin,
  ClipboardList,
  Building2,
  Zap,
} from "lucide-react";
import { cn } from "shared";
import { signOut, useSession } from "next-auth/react";

interface SidebarItemProps {
  href: string;
  icon: React.ElementType;
  label: string;
  active?: boolean;
}

function SidebarItem({ href, icon: Icon, label, active }: SidebarItemProps) {
  return (
    <Link
      href={href}
      className={cn(
        "relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group",
        active
          ? "bg-[#212436] text-[#F0F2FA]"
          : "text-[#9498B8] hover:bg-[#212436] hover:text-[#F0F2FA]"
      )}
    >
      {/* Active indicator bar */}
      {active && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[var(--accent-default)] rounded-r-full" />
      )}
      <Icon
        className={cn(
          "w-[18px] h-[18px] shrink-0",
          active ? "text-[#F0F2FA]" : "text-[#5C6080] group-hover:text-[#9498B8]"
        )}
        strokeWidth={1.5}
      />
      <span className="text-sm font-medium">{label}</span>
    </Link>
  );
}

export function DashboardSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role?.toLowerCase() === "admin";

  const mainNavItems = [
    { label: "Tasks", icon: ClipboardList, href: "/tasks" },
    { label: "Leads", icon: User, href: "/leads" },
    { label: "Site Visits", icon: MapPin, href: "/site-visit" },
    { label: "Projects", icon: FileText, href: "/projects" },
    { label: "Quotations", icon: FileText, href: "/quotation" },
    { label: "Finance", icon: CreditCard, href: "/finance" },
    { label: "Payments", icon: CreditCard, href: "/payments" },
  ];

  const adminNavItems = [
    { label: "Tools", icon: Zap, href: "/tools" },
    { label: "Vendors", icon: Package, href: "/vendors" },
    { label: "Inventory", icon: LayoutGrid, href: "/inventory" },
    { label: "Master List", icon: Package, href: "/master-list" },
    { label: "Organization", icon: Building2, href: "/organization" },
  ];

  const visibleMain = mainNavItems.filter((item) => {
    if (isAdmin) return true;
    return ["Tasks", "Leads", "Site Visits", "Projects", "Quotations"].includes(item.label);
  });

  const visibleAdmin = isAdmin ? adminNavItems : [];

  const userInitials =
    session?.user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "U";

  return (
    <aside className="hidden md:flex w-[220px] shrink-0 bg-[#13161F] border-r border-[#2A2D3E] h-full flex-col">
      {/* Logo */}
      <div className="h-12 flex items-center px-5 border-b border-[#2A2D3E] shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="size-6 rounded bg-[var(--accent-default)] flex items-center justify-center">
            <span className="text-white font-bold">A</span>
          </div>
          <span className="text-[#F0F2FA] font-semibold text-xl tracking-wide">Atelier.</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto custom-scrollbar px-3 py-4 space-y-1">
        {/* Main section */}
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#5C6080]">
          Main
        </p>
        {visibleMain.map((item) => (
          <SidebarItem
            key={item.label}
            href={item.href}
            icon={item.icon}
            label={item.label}
            active={pathname.startsWith(item.href)}
          />
        ))}

        {/* Admin section */}
        {visibleAdmin.length > 0 && (
          <>
            <div className="pt-4 pb-2">
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#5C6080]">
                Admin
              </p>
            </div>
            {visibleAdmin.map((item) => (
              <SidebarItem
                key={item.label}
                href={item.href}
                icon={item.icon}
                label={item.label}
                active={pathname.startsWith(item.href)}
              />
            ))}
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="shrink-0 p-3 border-t border-[#2A2D3E] space-y-1">
        <Link
          href="/organization"
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#9498B8] hover:bg-[#212436] hover:text-[#F0F2FA] transition-all group"
        >
          <Settings
            className="w-[18px] h-[18px] text-[#5C6080] group-hover:text-[#9498B8]"
            strokeWidth={1.5}
          />
          <span className="text-sm font-medium">Settings</span>
        </Link>

        {/* User chip */}
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#212436] transition-all group cursor-pointer">
          <div className="w-7 h-7 rounded-full bg-[#212436] border border-[#363A52] flex items-center justify-center shrink-0">
            <span className="text-[10px] font-bold text-[#9498B8]">{userInitials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-[#F0F2FA] truncate">
              {session?.user?.name || "User"}
            </p>
            <p className="text-[10px] text-[#5C6080] truncate">{session?.user?.role || "Member"}</p>
          </div>
        </div>

        <form action={() => signOut({ callbackUrl: "/" })}>
          <button
            type="submit"
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#9498B8] hover:bg-[#2E1A1A] hover:text-[#F87171] transition-all group"
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" strokeWidth={1.5} />
            <span className="text-sm font-medium">Sign out</span>
          </button>
        </form>
      </div>
    </aside>
  );
}
