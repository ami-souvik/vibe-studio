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
import { Button } from "shared";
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
    color: "blue",
    dot: true,
    bookmarked: true,
  },
  {
    name: "New Quotation: Sky Garden Villa",
    lastEdited: "5 hours ago",
    category: "Quotation",
    color: "zinc",
    dot: false,
    bookmarked: false,
  },
  {
    name: "Lead Inquiry: Minimalist Studio",
    lastEdited: "1 day ago",
    category: "Lead",
    color: "purple",
    dot: true,
    bookmarked: false,
  },
  {
    name: "Site Survey: Riverside Loft",
    lastEdited: "2 days ago",
    category: "Survey",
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
    <PageContainer className="p-6 md:p-8">
      <PageHeader
        title={`Bonjour, ${firstName}!`}
        description="Your atelier's master command for the day."
        actions={
          <Button onClick={() => router.push("/leads")}>
            <Plus className="size-4" />
            Add Lead
          </Button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-2">
        {[
          {
            label: "Active Projects",
            value: "12",
            icon: Layout,
            iconBg: "bg-[#1B2F52]",
            iconColor: "text-[#5CA8FF]",
            trend: "+2 this month",
          },
          {
            label: "New Leads",
            value: "08",
            icon: Target,
            iconBg: "bg-[#2A1E52]",
            iconColor: "text-[#A78BFA]",
            trend: "+12% velocity",
          },
          {
            label: "Pending Quotes",
            value: "05",
            icon: FileText,
            iconBg: "bg-[#212436]",
            iconColor: "text-[#9498B8]",
            trend: "₹12L pipeline",
          },
          {
            label: "Accounts In",
            value: "₹4.2L",
            icon: DollarSign,
            iconBg: "bg-[#172E22]",
            iconColor: "text-[#4ADE80]",
            trend: "Paid this week",
          },
        ].map((stat, i) => (
          <div
            key={i}
            className="group cursor-pointer bg-[#1A1D2B] border border-[#2A2D3E] rounded-2xl p-5 hover:border-[#363A52] transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={cn("p-2.5 rounded-xl", stat.iconBg)}>
                <stat.icon className={cn("w-5 h-5", stat.iconColor)} />
              </div>
              <ArrowUpRight className="w-4 h-4 text-[#5C6080] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#9498B8]">
                {stat.label}
              </p>
              <h3 className="text-2xl font-bold text-[#F0F2FA] leading-none">{stat.value}</h3>
              <p className="text-xs text-[#5C6080] pt-1">{stat.trend}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        {/* Recent Activity */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#9498B8] flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Recent Activity
            </h3>
            <Button
              variant="ghost"
              size="sm"
              className="text-xs text-[#5C6080]"
              onClick={() => router.push("/projects")}
            >
              View Archive
            </Button>
          </div>

          <div className="bg-[#1A1D2B] border border-[#2A2D3E] rounded-2xl overflow-hidden">
            {ATELIER_ACTIVITY.map((item, i) => (
              <div
                key={i}
                className="group flex items-center justify-between px-4 py-3.5 border-b border-[#2A2D3E] last:border-0 hover:bg-[#212436] transition-colors cursor-pointer"
                onClick={() => router.push("/projects")}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#212436] flex items-center justify-center shrink-0 border border-[#2A2D3E]">
                    <Layout className="w-4 h-4 text-[#5C6080]" />
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-medium text-[#F0F2FA] truncate">{item.name}</span>
                    <span className="text-xs text-[#5C6080]">{item.lastEdited}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 ml-3 shrink-0">
                  <StatusBadge
                    label={item.category}
                    variant={
                      item.color === "blue" ||
                      item.color === "purple" ||
                      item.color === "pink" ||
                      item.color === "green" ||
                      item.color === "zinc" ||
                      item.color === "red" ||
                      item.color === "yellow"
                        ? (item.color as
                            | "blue"
                            | "purple"
                            | "pink"
                            | "green"
                            | "zinc"
                            | "red"
                            | "yellow")
                        : "zinc"
                    }
                    dot={item.dot}
                  />
                  <div className="hidden md:flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 rounded-lg hover:bg-[#272A3D] transition-colors">
                      <Bookmark
                        className={cn(
                          "h-3.5 w-3.5 text-[#5C6080]",
                          item.bookmarked ? "fill-[#3D6FFF] text-[#3D6FFF]" : ""
                        )}
                      />
                    </button>
                    <button className="p-1.5 rounded-lg hover:bg-[#272A3D] transition-colors">
                      <MoreHorizontal className="h-3.5 w-3.5 text-[#5C6080]" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#9498B8]">
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: "New Quotation",
                route: "/quotation/new",
                icon: FileText,
                iconBg: "bg-[#1B2F52]",
                iconColor: "text-[#5CA8FF]",
              },
              {
                label: "Open Tasks",
                route: "/tasks",
                icon: Activity,
                iconBg: "bg-[#2A1E52]",
                iconColor: "text-[#A78BFA]",
              },
              {
                label: "Inventory Check",
                route: "/inventory",
                icon: Landmark,
                iconBg: "bg-[#212436]",
                iconColor: "text-[#9498B8]",
              },
              {
                label: "Site Surveys",
                route: "/site-visit",
                icon: MapPin,
                iconBg: "bg-[#2A2218]",
                iconColor: "text-[#FBBF24]",
              },
            ].map((action, i) => (
              <div
                key={i}
                className="bg-[#1A1D2B] border border-[#2A2D3E] rounded-2xl p-5 hover:border-[#363A52] transition-all text-center cursor-pointer group"
                onClick={() => router.push(action.route)}
              >
                <div
                  className={cn(
                    "w-11 h-11 rounded-2xl mx-auto mb-3 flex items-center justify-center group-hover:scale-110 transition-transform",
                    action.iconBg
                  )}
                >
                  <action.icon className={cn("w-5 h-5", action.iconColor)} />
                </div>
                <p className="text-xs font-semibold text-[#F0F2FA] uppercase tracking-wide">
                  {action.label}
                </p>
              </div>
            ))}
          </div>

          {/* CTA Card */}
          <div
            className="bg-[#1E2E6B] border border-[#2A3D7A] rounded-2xl p-6 relative overflow-hidden group cursor-pointer"
            onClick={() => router.push("/master-list")}
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#3D6FFF]/10 blur-3xl -mr-8 -mt-8" />
            <div className="relative z-10 space-y-3">
              <h4 className="text-base font-bold tracking-tight text-[#F0F2FA]">
                Manage Pricing Catalog
              </h4>
              <p className="text-sm text-[#9498B8] leading-relaxed max-w-[220px]">
                Keep your pricing current. Update the master rate list for all new estimations.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="border-[#3D6FFF]/40 text-[#7FA3FF] hover:bg-[#3D6FFF]/10"
              >
                Open Price List
              </Button>
            </div>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
