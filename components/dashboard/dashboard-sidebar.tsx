"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Settings,
  Package,
  Users,
  Tag,
  FileText,
  ChevronDown,
  LogOut,
  LayoutGrid,
  User,
  CreditCard,
  MapPin,
  ClipboardList,
  Building2,
  Zap,
} from "lucide-react";
import { AppLogo, Button, cn } from "shared";
import { signOut, useSession } from "next-auth/react";

interface SidebarItemProps {
  href: string;
  icon: React.ElementType;
  label: string;
  active?: boolean;
  hasSubmenu?: boolean;
  children?: React.ReactNode;
}

function SidebarItem({ href, icon: Icon, label, active, hasSubmenu, children }: SidebarItemProps) {
  const [isOpen, setIsOpen] = React.useState(active || false);

  React.useEffect(() => {
    if (active) {
      setIsOpen(true);
    }
  }, [active]);

  const handleToggle = () => {
    if (hasSubmenu) {
      // If it's a mobile view or if we want to prevent navigation on toggle, we could do e.preventDefault()
      // but usually sidebar items with submenus either navigate to a default child or just toggle.
      // For now, let's allow navigation while toggling to stay consistent with existing behavior.
      setIsOpen(!isOpen);
    }
  };

  return (
    <div className="space-y-1">
      <Link
        href={href}
        onClick={handleToggle}
        className={cn(
          "flex items-center justify-between px-3 py-1.5 rounded-lg transition-all group",
          active
            ? "bg-gray-200 text-stone-900"
            : "text-stone-500 hover:text-stone-900 hover:bg-white/50"
        )}
      >
        <div className="flex items-center gap-3.5">
          <Icon
            className={cn(
              "w-3.5 h-3.5",
              active ? "text-stone-900" : "text-stone-400 group-hover:text-stone-900"
            )}
          />
          <span className="font-medium">{label}</span>
        </div>
        {hasSubmenu && (
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 transition-transform text-stone-400",
              isOpen && "rotate-180"
            )}
          />
        )}
      </Link>
      {isOpen && children && <div className="ml-4.5 mt-1">{children}</div>}
    </div>
  );
}

function SubItem({ href, label, active }: { href: string; label: string; active?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "block py-1 transition-colors font-sans border-l-2 px-4",
        active ? "border-stone-600" : "border-stone-200/60"
      )}
    >
      <div
        className={cn(
          "block py-1.5 px-2 rounded-lg transition-colors font-sans",
          active
            ? "text-stone-900 font-medium bg-gray-200/80"
            : "text-stone-400 hover:text-stone-900 hover:bg-stone-50"
        )}
      >
        {label}
      </div>
    </Link>
  );
}

export function DashboardSidebar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const isAdmin = session?.user?.role?.toLowerCase() === "admin";

  const allNavItems = [
    { label: "Tasks", title: "Tasks", icon: ClipboardList, href: "/tasks" },
    { label: "Leads", title: "Leads", icon: User, href: "/leads" },
    { label: "Site Visits", title: "Site Visits", icon: MapPin, href: "/site-visit" },
    { label: "Projects", title: "Projects", icon: FileText, href: "/projects" },
    { label: "Quotations", title: "Quotations", icon: FileText, href: "/quotation" },
    { label: "Finance", title: "Finance", icon: CreditCard, href: "/finance" },

    { label: "Tools", title: "Tools", icon: Zap, href: "/tools" },
    { label: "Vendors", title: "Vendors", icon: Package, href: "/vendors" },
    { label: "Inventory", title: "Inventory", icon: LayoutGrid, href: "/inventory" },
    { label: "Master List", title: "Master List", icon: Package, href: "/master-list" },
    { label: "Organization", title: "Organization", icon: Building2, href: "/organization" },
  ];

  const filteredNavItems = allNavItems.filter((item) => {
    if (isAdmin) return true;
    return ["Tasks", "Leads", "Site Visits", "Projects", "Quotations"].includes(item.label);
  });
  return (
    <aside className="w-full md:w-56 bg-transparent h-full flex flex-col border-none">
      {/* Logo Section */}
      <div className="hidden md:flex h-16 items-center px-4">
        <Link href="/dashboard">
          <AppLogo />
        </Link>
      </div>

      <div className="px-4 max-lg:py-4 flex-1 overflow-y-auto custom-scrollbar">
        <nav className="space-y-1.5">
          {filteredNavItems.map((item) => (
            <SidebarItem
              key={item.label}
              href={item.href}
              icon={item.icon}
              label={item.label}
              active={pathname.startsWith(item.href)}
            />
          ))}
        </nav>
      </div>

      {/* Footer Section */}
      <div className="p-4 border-t border-stone-100 flex flex-col gap-1">
        <form action={() => signOut({ callbackUrl: "/" })}>
          <Button variant="ghost" className="rounded-xl hover:bg-red-400/10">
            <LogOut className="h-5 w-5 text-red-500" />
            Sign out
          </Button>
        </form>
      </div>
    </aside>
  );
}
