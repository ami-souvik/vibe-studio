"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  ClipboardList,
  CreditCard,
  FileText,
  FolderOpen,
  LayoutGrid,
  LogOut,
  MapPin,
  Package,
  Sparkles,
  User,
} from "lucide-react";
import { AdminShell, HomeIcon, type AdminCommandLink, type AdminNavItem } from "@polaris-frame/ui";
import "@polaris-frame/ui/styles.css";

interface PolarisAdminShellProps {
  children: React.ReactNode;
  userName?: string | null;
  userRole?: string | null;
  onSignOut: () => Promise<void> | void;
}

export function PolarisAdminShell({
  children,
  userName,
  userRole,
  onSignOut,
}: PolarisAdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdmin = userRole?.toLowerCase() === "admin";

  const navItems = useMemo<AdminNavItem[]>(() => {
    const mainItems: AdminNavItem[] = [
      { label: "Home", href: "/admin", icon: <HomeIcon size={16} /> },
      { label: "Tasks", href: "/tasks", icon: <ClipboardList className="h-4 w-4" /> },
      { label: "Leads", href: "/leads", icon: <User className="h-4 w-4" /> },
      { label: "Site Visits", href: "/site-visit", icon: <MapPin className="h-4 w-4" /> },
      { label: "Projects", href: "/projects", icon: <FolderOpen className="h-4 w-4" /> },
      { label: "Quotations", href: "/quotation", icon: <FileText className="h-4 w-4" /> },
    ];

    if (isAdmin) {
      mainItems.push(
        { label: "Finance", href: "/finance", icon: <CreditCard className="h-4 w-4" /> },
        { label: "Payments", href: "/payments", icon: <CreditCard className="h-4 w-4" /> },
        { label: "Vendors", href: "/vendors", icon: <Package className="h-4 w-4" /> },
        { label: "Inventory", href: "/inventory", icon: <LayoutGrid className="h-4 w-4" /> },
        { label: "Master List", href: "/master-list", icon: <Package className="h-4 w-4" /> }
      );
    }

    mainItems.push({
      label: "Assistant",
      href: "/assistant",
      icon: <Sparkles className="h-4 w-4" />,
      subItems: [{ label: "Agent Tools", href: "/assistant/tools" }],
    });

    return mainItems;
  }, [isAdmin]);

  const commandLinks = useMemo<AdminCommandLink[]>(() => {
    const links: AdminCommandLink[] = navItems.map((item) => ({
      label: item.label,
      href: item.href,
      section: "Workspace",
    }));

    if (isAdmin) {
      links.push({
        label: "Organization",
        href: "/organization",
        section: "Settings",
      });
    }

    return links;
  }, [navItems, isAdmin]);

  const mobileDockItems = useMemo(
    () => [
      { label: "Tasks", href: "/tasks", icon: <ClipboardList className="h-4 w-4" /> },
      { label: "Leads", href: "/leads", icon: <User className="h-4 w-4" /> },
      { label: "Projects", href: "/projects", icon: <FolderOpen className="h-4 w-4" /> },
      { label: "Quotes", href: "/quotation", icon: <FileText className="h-4 w-4" /> },
    ],
    []
  );

  return (
    <AdminShell
      currentPath={pathname}
      homePath="/"
      onNavigate={(href) => router.push(href)}
      renderLink={({ href, children: linkChildren, ...rest }) => (
        <Link key={href} href={href} {...rest}>
          {linkChildren}
        </Link>
      )}
      brand={{ name: "Atelier", badgeText: "ATL", href: "/" }}
      navItems={navItems}
      settingsItem={
        isAdmin
          ? {
              label: "Organization",
              href: "/organization",
              icon: <Building2 className="h-4 w-4" />,
            }
          : undefined
      }
      commandLinks={commandLinks}
      mobileDockItems={mobileDockItems}
      searchPlaceholder="Search sections..."
      statusBox={{
        text: `${userName || "User"} · ${userRole || "Member"}`,
        footerSlot: (
          <button
            type="button"
            onClick={onSignOut}
            className="flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-white/15 bg-transparent px-2.5 py-1.5 text-xs font-medium text-[#e3e3e3] transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </button>
        ),
      }}
    >
      {children}
    </AdminShell>
  );
}
