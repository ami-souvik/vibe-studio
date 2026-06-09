"use client";
import React from "react";
import { cn } from "../../lib/utils";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export interface MobileViewToggleProps {
  activePane: "sidebar" | "content";
  setActivePane: (pane: "sidebar" | "content") => void;
  sidebarLabel?: string;
  contentLabel?: string;
  className?: string;
}

export function MobileViewToggle({
  activePane,
  setActivePane,
  sidebarLabel = "Config",
  contentLabel = "Preview",
  className,
}: MobileViewToggleProps) {
  return (
    <div
      className={cn(
        "md:hidden flex items-center justify-center p-2 border-b border-[#2A2D3E] bg-[#13161F] shrink-0 z-20 sticky top-0",
        className
      )}
    >
      <div className="flex bg-[#212436] p-0.5 rounded-xl w-full max-w-[320px]">
        <button
          onClick={() => setActivePane("sidebar")}
          className={cn(
            "flex-1 py-2 text-xs font-semibold rounded-lg transition-all",
            activePane === "sidebar" ? "bg-[#272A3D] text-[#F0F2FA] shadow-sm" : "text-[#5C6080]"
          )}
        >
          {sidebarLabel}
        </button>
        <button
          onClick={() => setActivePane("content")}
          className={cn(
            "flex-1 py-2 text-xs font-semibold rounded-lg transition-all",
            activePane === "content" ? "bg-[#272A3D] text-[#F0F2FA] shadow-sm" : "text-[#5C6080]"
          )}
        >
          {contentLabel}
        </button>
      </div>
    </div>
  );
}

export interface SplitLayoutProps {
  sidebar: React.ReactNode;
  children: React.ReactNode;
  sidebarWidth?: string;
  className?: string;
  sidebarClassName?: string;
  contentClassName?: string;
  sidebarLabel?: string;
  contentLabel?: string;
}

export function SplitLayout({
  sidebar,
  children,
  sidebarWidth = "md:w-[380px]",
  className,
  sidebarClassName,
  contentClassName,
  sidebarLabel = "Config",
  contentLabel = "Preview",
}: SplitLayoutProps) {
  const [activePane, setActivePane] = React.useState<"sidebar" | "content">("sidebar");

  return (
    <div className={cn("flex flex-col md:flex-row h-full bg-black overflow-hidden", className)}>
      <MobileViewToggle
        activePane={activePane}
        setActivePane={setActivePane}
        sidebarLabel={sidebarLabel}
        contentLabel={contentLabel}
      />

      {/* Sidebar (Master) */}
      <div
        className={cn(
          "md:border-r border-[#2A2D3E] flex flex-col bg-[#13161F] overflow-hidden shrink-0 w-full h-full",
          sidebarWidth,
          sidebarClassName,
          activePane === "sidebar" ? "flex" : "hidden md:flex"
        )}
      >
        {sidebar}
      </div>

      {/* Main Content (Detail/Preview) */}
      <div
        className={cn(
          "flex-1 relative flex flex-col overflow-hidden min-w-0 bg-[#0C0E14] h-full",
          contentClassName,
          activePane === "content" ? "flex" : "hidden md:flex"
        )}
      >
        {children}
      </div>
    </div>
  );
}

interface SplitSidebarHeaderProps {
  title: string;
  backHref?: string;
  backLabel?: string;
  actions?: React.ReactNode;
  className?: string;
}

export function SplitSidebarHeader({
  title,
  backHref,
  backLabel = "Back",
  actions,
  className,
}: SplitSidebarHeaderProps) {
  return (
    <div className={cn("p-5 border-b border-[#2A2D3E] shrink-0", className)}>
      {backHref && (
        <Link
          href={backHref}
          className="flex items-center gap-2 text-[#5C6080] hover:text-[#F0F2FA] transition-colors font-medium mb-4 md:mb-6 group"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          {backLabel}
        </Link>
      )}

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-lg font-black tracking-[-0.02em] text-[#F0F2FA] truncate">{title}</h1>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>
    </div>
  );
}

interface PageLayoutProps {
  title: string | React.ReactNode;
  description?: string | React.ReactNode;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
  headerClassName?: string;
}

export function PageLayout({
  title,
  description,
  children,
  actions,
  className,
  headerClassName,
}: PageLayoutProps) {
  return (
    <div className={cn("min-h-full bg-black font-sans", className)}>
      {/* Top accent bar */}
      <div className="h-[3px] w-full bg-[var(--primary)]" />

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 md:py-10">
        {/* Header */}
        <div
          className={cn(
            "flex flex-col md:flex-row md:justify-between md:items-end mb-8 pb-6 border-b border-[#2A2D3E] gap-4",
            headerClassName
          )}
        >
          <div>
            {typeof description === "string" ? (
              <p className="text-[9px] font-black uppercase tracking-[0.35em] text-[var(--primary)] mb-2">
                {description}
              </p>
            ) : (
              description
            )}
            {typeof title === "string" ? (
              <h1 className="text-3xl md:text-4xl font-black tracking-[-0.03em] leading-none text-[#F0F2FA]">
                {title}
              </h1>
            ) : (
              title
            )}
          </div>
          {actions && <div className="flex items-center gap-2 md:gap-3 shrink-0">{actions}</div>}
        </div>

        {/* Content */}
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">{children}</div>
      </div>
    </div>
  );
}

export function LayoutContentHeader({
  icon,
  children,
}: {
  icon?: React.ElementType;
  children: string;
}) {
  const Icon = icon;
  return (
    <div className="flex items-center gap-2">
      {Icon ? <Icon className="w-4 h-4 text-[#9498B8]" /> : null}
      <h2 className="font-semibold text-[#F0F2FA] text-sm uppercase tracking-wider">{children}</h2>
    </div>
  );
}

export function LayoutContentSubHeader({
  icon,
  children,
}: {
  icon?: React.ElementType;
  children: string;
}) {
  const Icon = icon;
  return (
    <div className="flex items-center gap-2">
      {Icon ? <Icon className="w-4 h-4 text-[#5C6080]" /> : null}
      <p className="text-xs font-semibold text-[#5C6080] uppercase tracking-wider">{children}</p>
    </div>
  );
}

export function LayoutContent({
  header,
  children,
  className,
}: {
  header: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className="space-y-4">
      {header}
      <div
        className={cn("p-5 bg-[#1A1D2B] rounded-2xl border border-[#2A2D3E] space-y-6", className)}
      >
        {children}
      </div>
    </div>
  );
}

interface TabProps {
  id: string;
  label: string;
  icon?: React.ElementType;
}

interface TabsProps {
  tabs: TabProps[];
  activeTab: string;
  onTabChange: (id: string) => void;
  className?: string;
}

export function LayoutTabs({ tabs, activeTab, onTabChange, className }: TabsProps) {
  return (
    <div
      className={cn(
        "flex border-b border-[#2A2D3E] shrink-0 overflow-x-auto no-scrollbar",
        className
      )}
    >
      <div className="flex flex-1 min-w-max md:min-w-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "flex-1 md:flex-none md:min-w-[120px] py-3 px-4 text-sm font-medium transition-all relative flex items-center justify-center gap-2 whitespace-nowrap",
              activeTab === tab.id ? "text-[#F0F2FA]" : "text-[#5C6080] hover:text-[#9498B8]"
            )}
          >
            {tab.icon && <tab.icon className="w-4 h-4" />}
            {tab.label}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--primary)]" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
