"use client";

import { useSession } from "next-auth/react";
import {
  Bookmark,
  MoreHorizontal,
  Activity,
  Plus,
  ArrowUpRight,
  Target,
  Layout,
  FileText,
  DollarSign,
  Landmark,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/dashboard/page-header";
import { PageContainer } from "@/components/dashboard/page-container";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const ATELIER_ACTIVITY = [
  {
    name: "Luxury Penthouse Renovation",
    lastEdited: "2 hours ago",
    category: "Project",
    created: "Apr 01, 2026",
    color: "blue",
    dot: true,
    bookmarked: true,
  },
  {
    name: "New Quotation: Sky Garden Villa",
    lastEdited: "5 hours ago",
    category: "Quotation",
    created: "Mar 31, 2026",
    color: "zinc",
    dot: false,
    bookmarked: false,
  },
  {
    name: "Lead Inquiry: Minimalist Studio",
    lastEdited: "1 day ago",
    category: "Lead",
    created: "Mar 30, 2026",
    color: "purple",
    dot: true,
    bookmarked: false,
  },
  {
    name: "Site Survey: Riverside Loft",
    lastEdited: "2 days ago",
    category: "Survey",
    created: "Mar 29, 2026",
    color: "yellow",
    dot: true,
    bookmarked: false,
  },
];

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const firstName = session?.user?.name?.split(" ")[0] || "Artist";

  return (
    <PageContainer>
      <PageHeader
        title={`Bonjour, ${firstName}!`}
        description="Your atelier's master command for the day."
        actions={
          <Button onClick={() => router.push("/leads")} className="rounded-full">
            <Plus className="w-4 h-4 mr-2" />
            New Perspective
          </Button>
        }
      />

      {/* Atelier Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
        {[
          {
            label: "Active Projects",
            value: "12",
            icon: Layout,
            color: "bg-blue-50 text-blue-600",
            trend: "+2 this month",
          },
          {
            label: "New Leads",
            value: "08",
            icon: Target,
            color: "bg-purple-50 text-purple-600",
            trend: "+12% velocity",
          },
          {
            label: "Pending Quotes",
            value: "05",
            icon: FileText,
            color: "bg-zinc-50 text-zinc-600",
            trend: "₹12L pipeline",
          },
          {
            label: "Accounts In",
            value: "₹4.2L",
            icon: DollarSign,
            color: "bg-emerald-50 text-emerald-600",
            trend: "Paid this week",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="bg-white border border-slate-100 rounded-[24px] p-6 shadow-sm hover:shadow-md transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-2.5 rounded-xl", stat.color)}>
                <stat.icon className="w-5 h-5" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                {stat.label}
              </p>
              <h3 className="text-2xl font-bold text-zinc-900 leading-none">{stat.value}</h3>
              <p className="text-[10px] font-bold text-slate-400 mt-2">{stat.trend}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Atelier Workflow Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-900 flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Recent Artifacts
            </h3>
            <Button
              variant="ghost"
              size="sm"
              className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-zinc-900"
              onClick={() => router.push("/projects")}
            >
              View Archive
            </Button>
          </div>

          <div className="bg-white border border-slate-100 rounded-[32px] p-4 shadow-sm space-y-1">
            {ATELIER_ACTIVITY.map((item, i) => (
              <div
                key={i}
                className="group flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50/50 transition-all cursor-pointer"
                onClick={() => router.push("/projects")}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center shrink-0 border border-slate-100">
                    <Layout className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-bold text-zinc-900 truncate">{item.name}</span>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                      {item.lastEdited}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  <StatusBadge
                    label={item.category}
                    variant={
                      item.color === "amber"
                        ? "yellow"
                        : item.color === "rose"
                          ? "red"
                          : item.color === "emerald"
                            ? "green"
                            : item.color === "blue" ||
                                item.color === "purple" ||
                                item.color === "pink" ||
                                item.color === "green" ||
                                item.color === "zinc" ||
                                item.color === "red" ||
                                item.color === "yellow"
                              ? item.color
                              : "zinc"
                    }
                    dot={item.dot}
                  />
                  <div className="hidden md:flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="h-8 w-8 rounded-full text-slate-300 hover:text-zinc-900"
                    >
                      <Bookmark
                        className={cn(
                          "h-4 w-4",
                          item.bookmarked ? "fill-blue-500 text-blue-500" : ""
                        )}
                      />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className="h-8 w-8 rounded-full text-slate-300"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions / Shortcuts */}
        <div className="space-y-6">
          <h3 className="text-xs font-black uppercase tracking-[0.2em] text-zinc-900 px-2">
            Rapid Operations
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {[
              {
                label: "New Quotation",
                route: "/quotation/new",
                icon: FileText,
                color: "bg-blue-50/50 text-blue-600",
              },
              {
                label: "Lead Pipeline",
                route: "/leads",
                icon: Target,
                color: "bg-purple-50/50 text-purple-600",
              },
              {
                label: "Inventory Check",
                route: "/inventory",
                icon: Landmark,
                color: "bg-zinc-50/50 text-zinc-600",
              },
              {
                label: "Site Surveys",
                route: "/site-visit",
                icon: MapPin,
                color: "bg-yellow-50/50 text-yellow-600",
              },
            ].map((action, i) => (
              <div
                key={i}
                className="bg-white border border-slate-100 rounded-[28px] p-6 shadow-sm hover:ring-2 hover:ring-zinc-900/5 transition-all text-center cursor-pointer group"
                onClick={() => router.push(action.route)}
              >
                <div
                  className={cn(
                    "w-12 h-12 rounded-2xl mx-auto mb-4 flex items-center justify-center group-hover:scale-110 transition-transform",
                    action.color
                  )}
                >
                  <action.icon className="w-6 h-6" />
                </div>
                <p className="text-xs font-bold text-zinc-900 uppercase tracking-widest">
                  {action.label}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-zinc-900 text-white rounded-[32px] p-8 mt-12 relative overflow-hidden group cursor-pointer shadow-xl">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 blur-3xl -mr-16 -mt-16 group-hover:bg-white/10 transition-all duration-700" />
            <div className="relative z-10 space-y-4">
              <h4 className="text-xl font-bold tracking-tight">Standardize Your Atelier</h4>
              <p className="text-sm text-zinc-400 leading-relaxed max-w-[240px]">
                Keep your pricing current. Update the master rate list for all new estimations.
              </p>
              <Button
                variant="outline"
                className="rounded-full border-zinc-700 bg-transparent text-white hover:bg-zinc-800 hover:border-zinc-600 transition-all"
                onClick={() => router.push("/master-list")}
              >
                Open Price Master
              </Button>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
