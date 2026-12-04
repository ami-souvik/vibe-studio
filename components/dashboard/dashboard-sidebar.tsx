"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Package,
  FileText,
  LogOut,
  LayoutGrid,
  User,
  CreditCard,
  MapPin,
  ClipboardList,
  Building2,
  Command,
  Plus,
  Wrench,
  MessageSquare,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut, useSession } from "@/lib/auth/auth-client";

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
      {active && (
        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[var(--accent-default)] rounded-r-full" />
      )}
      <Icon
        className={cn(
          "w-[16px] h-[16px] shrink-0",
          active ? "text-[#F0F2FA]" : "text-[#5C6080] group-hover:text-[#9498B8]"
        )}
        strokeWidth={active ? 2 : 1.5}
      />
      <span className="text-xs font-bold uppercase tracking-[0.08em]">{label}</span>
    </Link>
  );
}

interface ChatSession {
  id: string;
  title: string;
  createdAt: string;
  lastMessageAt: string;
}

function AssistantSection() {
  const pathname = usePathname();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [expanded, setExpanded] = useState(true);
  const [creating, setCreating] = useState(false);
  const isAssistantActive = pathname.startsWith("/assistant");

  useEffect(() => {
    fetch("/api/chat/sessions")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setSessions(data.slice(0, 7));
      })
      .catch(() => {});
  }, [pathname]); // Refresh sessions when navigating

  const handleNewChat = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    try {
      // If the most recent session is still untouched (title === "New Chat"),
      // navigate to it instead of creating a duplicate blank session.
      if (sessions.length > 0 && sessions[0].title === "New Chat") {
        window.location.href = `/assistant?session=${sessions[0].id}`;
        return;
      }
      const res = await fetch("/api/chat/sessions", { method: "POST" });
      const data = await res.json();
      window.location.href = `/assistant?session=${data.id}`;
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      {/* Section header */}
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-1.5 group"
      >
        <div className="flex items-center gap-2">
          <Command
            className={cn("w-3 h-3", isAssistantActive ? "text-[#F05722]" : "text-[#5C6080]")}
          />
          <span
            className={cn(
              "text-[9px] font-black uppercase tracking-[0.2em]",
              isAssistantActive ? "text-[#F05722]" : "text-[#5C6080]"
            )}
          >
            Atelier Assistant
          </span>
        </div>
        {expanded ? (
          <ChevronDown className="w-3 h-3 text-[#5C6080]" />
        ) : (
          <ChevronRight className="w-3 h-3 text-[#5C6080]" />
        )}
      </button>

      {expanded && (
        <div className="space-y-0.5 mt-1">
          {/* New Chat button */}
          <button
            onClick={handleNewChat}
            disabled={creating}
            className={cn(
              "w-full relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group",
              "text-[#9498B8] hover:bg-[#212436] hover:text-[#F0F2FA]",
              creating && "opacity-60 cursor-not-allowed"
            )}
          >
            <Plus
              className="w-[16px] h-[16px] shrink-0 text-[#5C6080] group-hover:text-[#F05722]"
              strokeWidth={1.5}
            />
            <span className="text-xs font-bold uppercase tracking-[0.08em]">New Chat</span>
          </button>

          {/* Tools link */}
          <Link
            href="/assistant/tools"
            className={cn(
              "relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group",
              pathname === "/assistant/tools"
                ? "bg-[#212436] text-[#F0F2FA]"
                : "text-[#9498B8] hover:bg-[#212436] hover:text-[#F0F2FA]"
            )}
          >
            {pathname === "/assistant/tools" && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 bg-[var(--accent-default)] rounded-r-full" />
            )}
            <Wrench
              className={cn(
                "w-[16px] h-[16px] shrink-0",
                pathname === "/assistant/tools"
                  ? "text-[#F0F2FA]"
                  : "text-[#5C6080] group-hover:text-[#9498B8]"
              )}
              strokeWidth={pathname === "/assistant/tools" ? 2 : 1.5}
            />
            <span className="text-xs font-bold uppercase tracking-[0.08em]">Agent Tools</span>
          </Link>

          {/* Session list */}
          {sessions.length > 0 && (
            <div className="pt-1 pb-0.5">
              <p className="px-3 mb-1 text-[8px] font-black uppercase tracking-[0.2em] text-[#3A3D50]">
                Recent
              </p>
              {sessions.map((sess) => {
                const isActive =
                  pathname === "/assistant" &&
                  typeof window !== "undefined" &&
                  new URLSearchParams(window.location.search).get("session") === sess.id;
                return (
                  <Link
                    key={sess.id}
                    href={`/assistant?session=${sess.id}`}
                    className={cn(
                      "relative flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all duration-150 group",
                      isActive
                        ? "bg-[#212436] text-[#F0F2FA]"
                        : "text-[#9498B8] hover:bg-[#212436] hover:text-[#F0F2FA]"
                    )}
                  >
                    {isActive && (
                      <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-[var(--accent-default)] rounded-r-full" />
                    )}
                    <MessageSquare
                      className={cn(
                        "w-3 h-3 shrink-0",
                        isActive ? "text-[#9498B8]" : "text-[#3A3D50] group-hover:text-[#5C6080]"
                      )}
                      strokeWidth={1.5}
                    />
                    <span className="text-[11px] font-medium truncate leading-tight">
                      {sess.title}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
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
        <Link href="/tasks" className="flex items-center gap-2">
          <span className="text-[#F0F2FA] font-black text-base tracking-tight uppercase">
            Atelier
          </span>
          <span
            className="w-1.5 h-1.5 rounded-sm shrink-0"
            style={{ background: "var(--accent-default)" }}
          />
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto custom-scrollbar px-3 py-4 space-y-1">
        {/* Main section */}
        <p className="px-3 mb-2 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080]">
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
              <p className="px-3 text-[9px] font-black uppercase tracking-[0.2em] text-[#5C6080]">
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

        {/* Atelier Assistant section */}
        <div className="pt-4">
          <AssistantSection />
        </div>
      </nav>

      {/* Footer */}
      <div className="shrink-0 p-3 border-t border-[#2A2D3E] space-y-1">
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

        <button
          type="button"
          onClick={async () => {
            await signOut();
            window.location.href = "/login";
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#9498B8] hover:bg-[#2E1A1A] hover:text-[#F87171] transition-all group"
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" strokeWidth={1.5} />
          <span className="text-sm font-medium">Sign out</span>
        </button>
      </div>
    </aside>
  );
}
