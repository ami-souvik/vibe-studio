"use client";
import React from "react";
import { cn } from "../../lib/utils";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

/**
 * SplitLayout (Side-by-Side View)
 * Used for pages like Chat Widget settings, Playground, and Chat Logs.
 */
export interface MobileViewToggleProps {
  activePane: "sidebar" | "content";
  setActivePane: (pane: "sidebar" | "content") => void;
  sidebarLabel?: string;
  contentLabel?: string;
  className?: string; // Optional custom classes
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
        "md:hidden flex items-center justify-center p-2 border-b border-stone-100 bg-white shrink-0 z-20 sticky top-0",
        className
      )}
    >
      <div className="flex bg-stone-100 p-0.5 rounded-xl w-full max-w-[320px]">
        <button
          onClick={() => setActivePane("sidebar")}
          className={cn(
            "flex-1 py-2 text-[10px] font-bold uppercase tracking-[0.1em] rounded-lg transition-all",
            activePane === "sidebar" ? "bg-white text-stone-900 shadow-sm" : "text-stone-400"
          )}
        >
          {sidebarLabel}
        </button>
        <button
          onClick={() => setActivePane("content")}
          className={cn(
            "flex-1 py-2 text-[10px] font-bold uppercase tracking-[0.1em] rounded-lg transition-all",
            activePane === "content" ? "bg-white text-stone-900 shadow-sm" : "text-stone-400"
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
    <div className={cn("flex flex-col md:flex-row h-full bg-white overflow-hidden", className)}>
      <MobileViewToggle
        activePane={activePane}
        setActivePane={setActivePane}
        sidebarLabel={sidebarLabel}
        contentLabel={contentLabel}
      />

      {/* Sidebar (Master) */}
      <div
        className={cn(
          "md:border-r border-stone-100 flex flex-col bg-white overflow-hidden shrink-0 w-full h-full",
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
          "flex-1 relative flex flex-col overflow-hidden min-w-0 bg-stone-50 h-full",
          contentClassName,
          activePane === "content" ? "flex" : "hidden md:flex"
        )}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * SidebarHeader for SplitLayout
 */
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
    <div className={cn("p-4 border-b border-stone-50 shrink-0", className)}>
      {backHref && (
        <Link
          href={backHref}
          className="flex items-center gap-2 text-stone-400 hover:text-stone-900 transition-colors font-medium mb-4 md:mb-6 group"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          {backLabel}
        </Link>
      )}

      <div className="flex items-center justify-between gap-4">
        <h1 className="text-lg md:text-xl font-serif font-medium text-stone-900 truncate">
          {title}
        </h1>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>
    </div>
  );
}

/**
 * SingleLayout (Single View)
 * Used for pages like Leads, Topics, Sentiment, etc.
 */
interface PageLayoutProps {
  title: string | React.ReactNode;
  description?: string | React.ReactNode;
  children: React.ReactNode;
  actions?: React.ReactNode;
  maxWidth?: string;
  className?: string;
  headerClassName?: string;
}

export function PageLayout({
  title,
  description,
  children,
  actions,
  maxWidth = "max-w-6xl",
  className,
  headerClassName,
}: PageLayoutProps) {
  return (
    <div className={cn("min-h-full bg-stone-50 p-4 font-sans", className)}>
      <div className={cn("mx-auto", maxWidth)}>
        {/* Header */}
        <div
          className={cn(
            "flex flex-col md:flex-row md:justify-between md:items-center mb-3 md:mb-6 pb-3 md:pb-4 border-b border-stone-200 gap-4",
            headerClassName
          )}
        >
          <div className="space-y-0.5">
            {typeof title === "string" ? (
              <h1 className="text-xl md:text-2xl font-serif font-bold tracking-tight text-stone-900">
                {title}
              </h1>
            ) : (
              title
            )}
            {typeof description === "string" ? (
              <p className="text-stone-500 font-light leading-relaxed">{description}</p>
            ) : (
              description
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
      {Icon ? <Icon className="w-4 h-4 text-stone-500" /> : null}
      <h2 className="font-bold text-stone-900 uppercase tracking-widest">{children}</h2>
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
      {Icon ? <Icon className="w-4 h-4 text-stone-500" /> : null}
      <p className="text-[10px] font-bold text-stone-400 uppercase tracking-widest">{children}</p>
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
        className={cn("p-4 bg-stone-50 rounded-2xl border border-stone-100 space-y-6", className)}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Standard Tabs Component for Layouts
 */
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
        "flex border-b border-stone-50 shrink-0 overflow-x-auto no-scrollbar",
        className
      )}
    >
      <div className="flex flex-1 min-w-max md:min-w-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "flex-1 md:flex-none md:min-w-[120px] py-4 px-4 font-bold uppercase tracking-wider transition-all relative flex items-center justify-center gap-2 whitespace-nowrap",
              activeTab === tab.id ? "text-stone-900" : "text-stone-400 hover:text-stone-600"
            )}
          >
            {tab.icon && <tab.icon className="w-3.5 h-3.5" />}
            {tab.label}
            {activeTab === tab.id && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-stone-900" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
