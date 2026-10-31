"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, User, FolderOpen, FileText, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { signOut, useSession } from "@/lib/auth/auth-client";
import { MapPin, CreditCard, Package, LayoutGrid, Building2, Zap, LogOut, X } from "lucide-react";

const PRIMARY_NAV = [
  { label: "Tasks", icon: ClipboardList, href: "/tasks" },
  { label: "Leads", icon: User, href: "/leads" },
  { label: "Projects", icon: FolderOpen, href: "/projects" },
  { label: "Quotes", icon: FileText, href: "/quotation" },
];

const MORE_NAV = [
  { label: "Site Visits", icon: MapPin, href: "/site-visit" },
  { label: "Finance", icon: CreditCard, href: "/finance" },
  { label: "Payments", icon: CreditCard, href: "/payments" },
  { label: "Vendors", icon: Package, href: "/vendors" },
  { label: "Inventory", icon: LayoutGrid, href: "/inventory" },
  { label: "Tools", icon: Zap, href: "/tools" },
  { label: "Organization", icon: Building2, href: "/organization" },
];

export function MobileNav() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { data: session } = useSession();

  return (
    <>
      {/* Bottom nav bar — z-[80] keeps it above the drawer sheet (z-[70]) at all times */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-[80] bg-[#13161F] border-t border-[#2A2D3E] flex items-stretch h-16 safe-area-pb">
        {PRIMARY_NAV.map(({ label, icon: Icon, href }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex-1 flex flex-col items-center justify-center gap-1 transition-colors",
                active ? "text-[var(--accent-default)]" : "text-[#5C6080]"
              )}
            >
              <Icon className="size-5" strokeWidth={active ? 2 : 1.5} />
              <span className="text-[10px] font-semibold">{label}</span>
            </Link>
          );
        })}

        {/* More button */}
        <button
          onClick={() => setDrawerOpen(true)}
          className={cn(
            "flex-1 flex flex-col items-center justify-center gap-1 transition-colors",
            drawerOpen ? "text-[var(--accent-default)]" : "text-[#5C6080]"
          )}
        >
          <MoreHorizontal className="size-5" strokeWidth={1.5} />
          <span className="text-[10px] font-semibold">More</span>
        </button>
      </nav>

      {/* Drawer backdrop */}
      {drawerOpen && (
        <div
          className="md:hidden fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Drawer sheet — anchored to bottom-0 so translate-y-full pushes it fully off screen */}
      <div
        className={cn(
          "md:hidden fixed bottom-0 left-0 right-0 z-[70] bg-[#13161F] border-t border-[#2A2D3E] rounded-t-3xl transition-transform duration-300",
          drawerOpen ? "translate-y-0" : "translate-y-full"
        )}
      >
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-[#363A52]" />
        </div>

        <div className="flex items-center justify-between px-5 py-3 border-b border-[#2A2D3E]">
          <div>
            <p className="text-sm font-semibold text-[#F0F2FA]">{session?.user?.name || "User"}</p>
            <p className="text-[11px] text-[#5C6080]">{session?.user?.role || "Member"}</p>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="w-8 h-8 rounded-full bg-[#212436] flex items-center justify-center text-[#5C6080]"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-3 grid grid-cols-3 gap-2">
          {MORE_NAV.map(({ label, icon: Icon, href }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setDrawerOpen(false)}
                className={cn(
                  "flex flex-col items-center gap-2 p-3 rounded-2xl transition-colors",
                  active
                    ? "bg-[var(--accent-default)]/15 text-[var(--accent-default)]"
                    : "bg-[#1A1D2B] text-[#9498B8] hover:bg-[#212436]"
                )}
              >
                <Icon className="size-5" strokeWidth={1.5} />
                <span className="text-[11px] font-semibold text-center leading-tight">{label}</span>
              </Link>
            );
          })}
        </div>

        <div className="px-4 pt-1 pb-4">
          <button
            onClick={async () => {
              await signOut();
              window.location.href = "/login";
            }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-[#F87171] bg-[#2E1A1A]/50 hover:bg-[#2E1A1A] transition-colors"
          >
            <LogOut className="size-4" />
            <span className="text-sm font-semibold">Sign out</span>
          </button>
        </div>

        {/* Spacer so content clears the bottom nav bar */}
        <div className="h-16" />
      </div>
    </>
  );
}
